-- @WorkId = 0: create. @WorkId > 0: update that row.
CREATE OR ALTER PROCEDURE dbo.usp_SaveWork
    @WorkId INT,
    @ProjectName NVARCHAR(100),
    @Role NVARCHAR(100),
    @Technologies NVARCHAR(300),
    @LiveUrl NVARCHAR(300),
    @CodeUrl NVARCHAR(300),
    @Description NVARCHAR(1000),
    @IsActive BIT,
    @Sequence INT, -- position in the list; the other rows move to make room
    @UserId INT, -- owner of the row; other users can't change it
    @UserName VARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON; -- undo everything if one step fails

    DECLARE @Message VARCHAR(50);

    IF EXISTS (SELECT 1 FROM dbo.WorkMaster
               WHERE userId = @UserId AND projectName = @ProjectName AND workId <> @WorkId)
    BEGIN
        SELECT 0 AS Success, 'This project is already added' AS Message;
        RETURN;
    END;

    DECLARE @OldSequence INT =
        (SELECT sequence FROM dbo.WorkMaster WHERE workId = @WorkId AND userId = @UserId);

    BEGIN TRANSACTION;

    IF @WorkId = 0
    BEGIN
        INSERT INTO dbo.WorkMaster
            (projectName, role, technologies, liveUrl, codeUrl, description, isActive, sequence, userId, createdBy)
        VALUES
            (@ProjectName, @Role, @Technologies, @LiveUrl, @CodeUrl, @Description, @IsActive, @Sequence, @UserId, @UserName);

        SET @WorkId = SCOPE_IDENTITY();
        SET @Message = 'Project created';
    END
    ELSE
    BEGIN
        UPDATE dbo.WorkMaster
        SET projectName = @ProjectName,
            role = @Role,
            technologies = @Technologies,
            liveUrl = @LiveUrl,
            codeUrl = @CodeUrl,
            description = @Description,
            isActive = @IsActive,
            sequence = @Sequence,
            lastModifiedBy = @UserName,
            lastModifiedOn = SYSUTCDATETIME()
        WHERE workId = @WorkId AND userId = @UserId;

        IF @@ROWCOUNT = 0
        BEGIN
            COMMIT;
            SELECT 0 AS Success, 'Project not found' AS Message;
            RETURN;
        END;

        SET @Message = 'Project updated';
    END;

    -- Number the rows 1, 2, 3... again. The saved row goes before the row that had its
    -- position, or after it when moving down.
    WITH ordered AS
    (
        SELECT sequence, ROW_NUMBER() OVER (ORDER BY sequence,
            CASE WHEN workId <> @WorkId THEN 1 WHEN @Sequence > @OldSequence THEN 2 ELSE 0 END,
            workId) AS position
        FROM dbo.WorkMaster
        WHERE userId = @UserId
    )
    UPDATE ordered SET sequence = position WHERE sequence <> position;

    COMMIT;

    SELECT 1 AS Success, @Message AS Message, @WorkId AS WorkId;

    -- All rows, because their order may have changed
    EXEC dbo.usp_GetWork @UserId;
END;
