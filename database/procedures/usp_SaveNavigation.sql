-- @NavigationId = 0: create. @NavigationId > 0: update that row.
CREATE OR ALTER PROCEDURE dbo.usp_SaveNavigation
    @NavigationId INT,
    @SubMenuName NVARCHAR(100),
    @Url NVARCHAR(100),
    @IsActive BIT,
    @IsVisible BIT, -- 1: shown on the portfolio
    @Sequence INT, -- position in the list; the other rows move to make room
    @UserId INT, -- owner of the row; other users can't change it
    @UserName VARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON; -- undo everything if one step fails

    DECLARE @Message VARCHAR(50);

    IF EXISTS (SELECT 1 FROM dbo.NavigationMaster
               WHERE userId = @UserId AND url = @Url AND navigationId <> @NavigationId)
    BEGIN
        SELECT 0 AS Success, 'This URL is already used' AS Message;
        RETURN;
    END;

    DECLARE @OldSequence INT =
        (SELECT sequence FROM dbo.NavigationMaster WHERE navigationId = @NavigationId AND userId = @UserId);

    BEGIN TRANSACTION;

    IF @NavigationId = 0
    BEGIN
        INSERT INTO dbo.NavigationMaster (subMenuName, url, isActive, isVisible, sequence, userId, createdBy)
        VALUES (@SubMenuName, @Url, @IsActive, @IsVisible, @Sequence, @UserId, @UserName);

        SET @NavigationId = SCOPE_IDENTITY();
        SET @Message = 'Sub-menu created';
    END
    ELSE
    BEGIN
        UPDATE dbo.NavigationMaster
        SET subMenuName = @SubMenuName,
            url = @Url,
            isActive = @IsActive,
            isVisible = @IsVisible,
            sequence = @Sequence,
            lastModifiedBy = @UserName,
            lastModifiedOn = SYSUTCDATETIME()
        WHERE navigationId = @NavigationId AND userId = @UserId;

        IF @@ROWCOUNT = 0
        BEGIN
            COMMIT;
            SELECT 0 AS Success, 'Sub-menu not found' AS Message;
            RETURN;
        END;

        SET @Message = 'Sub-menu updated';
    END;

    -- Number the rows 1, 2, 3... again. The saved row goes before the row that had its
    -- position, or after it when moving down.
    WITH ordered AS
    (
        SELECT sequence, ROW_NUMBER() OVER (ORDER BY sequence,
            CASE WHEN navigationId <> @NavigationId THEN 1 WHEN @Sequence > @OldSequence THEN 2 ELSE 0 END,
            navigationId) AS position
        FROM dbo.NavigationMaster
        WHERE userId = @UserId
    )
    UPDATE ordered SET sequence = position WHERE sequence <> position;

    COMMIT;

    SELECT 1 AS Success, @Message AS Message, @NavigationId AS NavigationId;

    -- All rows, because their order may have changed
    EXEC dbo.usp_GetNavigation @UserId;
END;
