-- @ExperienceId = 0: create. @ExperienceId > 0: update that row.
CREATE OR ALTER PROCEDURE dbo.usp_SaveExperience
    @ExperienceId INT,
    @JobTitle NVARCHAR(100),
    @Company NVARCHAR(200),
    @Location NVARCHAR(100),
    @StartDate DATE,
    @EndDate DATE,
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

    IF EXISTS (SELECT 1 FROM dbo.ExperienceMaster
               WHERE userId = @UserId AND jobTitle = @JobTitle AND company = @Company
                 AND startDate = @StartDate AND experienceId <> @ExperienceId)
    BEGIN
        SELECT 0 AS Success, 'This experience is already added' AS Message;
        RETURN;
    END;

    DECLARE @OldSequence INT =
        (SELECT sequence FROM dbo.ExperienceMaster WHERE experienceId = @ExperienceId AND userId = @UserId);

    BEGIN TRANSACTION;

    IF @ExperienceId = 0
    BEGIN
        INSERT INTO dbo.ExperienceMaster
            (jobTitle, company, location, startDate, endDate, description, isActive, sequence, userId, createdBy)
        VALUES
            (@JobTitle, @Company, @Location, @StartDate, @EndDate, @Description, @IsActive, @Sequence, @UserId, @UserName);

        SET @ExperienceId = SCOPE_IDENTITY();
        SET @Message = 'Experience created';
    END
    ELSE
    BEGIN
        UPDATE dbo.ExperienceMaster
        SET jobTitle = @JobTitle,
            company = @Company,
            location = @Location,
            startDate = @StartDate,
            endDate = @EndDate,
            description = @Description,
            isActive = @IsActive,
            sequence = @Sequence,
            lastModifiedBy = @UserName,
            lastModifiedOn = SYSUTCDATETIME()
        WHERE experienceId = @ExperienceId AND userId = @UserId;

        IF @@ROWCOUNT = 0
        BEGIN
            COMMIT;
            SELECT 0 AS Success, 'Experience not found' AS Message;
            RETURN;
        END;

        SET @Message = 'Experience updated';
    END;

    -- Number the rows 1, 2, 3... again. The saved row goes before the row that had its
    -- position, or after it when moving down.
    WITH ordered AS
    (
        SELECT sequence, ROW_NUMBER() OVER (ORDER BY sequence,
            CASE WHEN experienceId <> @ExperienceId THEN 1 WHEN @Sequence > @OldSequence THEN 2 ELSE 0 END,
            experienceId) AS position
        FROM dbo.ExperienceMaster
        WHERE userId = @UserId
    )
    UPDATE ordered SET sequence = position WHERE sequence <> position;

    COMMIT;

    SELECT 1 AS Success, @Message AS Message, @ExperienceId AS ExperienceId;

    -- All rows, because their order may have changed
    EXEC dbo.usp_GetExperience @UserId;
END;
