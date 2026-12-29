-- @ObjectiveId = 0: create. @ObjectiveId > 0: update that row.
CREATE OR ALTER PROCEDURE dbo.usp_SaveObjective
    @ObjectiveId INT,
    @Title NVARCHAR(100),
    @Description NVARCHAR(2000),
    @IsActive BIT,
    @Sequence INT, -- position in the list; the other rows move to make room
    @UserId INT, -- owner of the row; other users can't change it
    @UserName VARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON; -- undo everything if one step fails

    DECLARE @Message VARCHAR(50);

    IF EXISTS (SELECT 1 FROM dbo.ObjectiveMaster
               WHERE userId = @UserId AND title = @Title AND objectiveId <> @ObjectiveId)
    BEGIN
        SELECT 0 AS Success, 'This objective is already added' AS Message;
        RETURN;
    END;

    DECLARE @OldSequence INT =
        (SELECT sequence FROM dbo.ObjectiveMaster WHERE objectiveId = @ObjectiveId AND userId = @UserId);

    BEGIN TRANSACTION;

    IF @ObjectiveId = 0
    BEGIN
        INSERT INTO dbo.ObjectiveMaster
            (title, description, isActive, sequence, userId, createdBy)
        VALUES
            (@Title, @Description, @IsActive, @Sequence, @UserId, @UserName);

        SET @ObjectiveId = SCOPE_IDENTITY();
        SET @Message = 'Objective created';
    END
    ELSE
    BEGIN
        UPDATE dbo.ObjectiveMaster
        SET title = @Title,
            description = @Description,
            isActive = @IsActive,
            sequence = @Sequence,
            lastModifiedBy = @UserName,
            lastModifiedOn = SYSUTCDATETIME()
        WHERE objectiveId = @ObjectiveId AND userId = @UserId;

        IF @@ROWCOUNT = 0
        BEGIN
            COMMIT;
            SELECT 0 AS Success, 'Objective not found' AS Message;
            RETURN;
        END;

        SET @Message = 'Objective updated';
    END;

    -- Number the rows 1, 2, 3... again. The saved row goes before the row that had its
    -- position, or after it when moving down.
    WITH ordered AS
    (
        SELECT sequence, ROW_NUMBER() OVER (ORDER BY sequence,
            CASE WHEN objectiveId <> @ObjectiveId THEN 1 WHEN @Sequence > @OldSequence THEN 2 ELSE 0 END,
            objectiveId) AS position
        FROM dbo.ObjectiveMaster
        WHERE userId = @UserId
    )
    UPDATE ordered SET sequence = position WHERE sequence <> position;

    COMMIT;

    SELECT 1 AS Success, @Message AS Message, @ObjectiveId AS ObjectiveId;

    -- All rows, because their order may have changed
    EXEC dbo.usp_GetObjective @UserId;
END;
