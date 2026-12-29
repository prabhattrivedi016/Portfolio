-- @EducationId = 0: create. @EducationId > 0: update that row.
CREATE OR ALTER PROCEDURE dbo.usp_SaveEducation
    @EducationId INT,
    @Degree NVARCHAR(100),
    @FieldOfStudy NVARCHAR(100),
    @Institution NVARCHAR(200),
    @StartYear SMALLINT,
    @EndYear SMALLINT,
    @Grade NVARCHAR(50),
    @IsActive BIT,
    @Sequence INT, -- position in the list; the other rows move to make room
    @UserId INT, -- owner of the row; other users can't change it
    @UserName VARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON; -- undo everything if one step fails

    DECLARE @Message VARCHAR(50);

    IF EXISTS (SELECT 1 FROM dbo.EducationMaster
               WHERE userId = @UserId AND degree = @Degree AND fieldOfStudy = @FieldOfStudy
                 AND institution = @Institution AND educationId <> @EducationId)
    BEGIN
        SELECT 0 AS Success, 'This education is already added' AS Message;
        RETURN;
    END;

    DECLARE @OldSequence INT =
        (SELECT sequence FROM dbo.EducationMaster WHERE educationId = @EducationId AND userId = @UserId);

    BEGIN TRANSACTION;

    IF @EducationId = 0
    BEGIN
        INSERT INTO dbo.EducationMaster
            (degree, fieldOfStudy, institution, startYear, endYear, grade, isActive, sequence, userId, createdBy)
        VALUES
            (@Degree, @FieldOfStudy, @Institution, @StartYear, @EndYear, @Grade, @IsActive, @Sequence, @UserId, @UserName);

        SET @EducationId = SCOPE_IDENTITY();
        SET @Message = 'Education created';
    END
    ELSE
    BEGIN
        UPDATE dbo.EducationMaster
        SET degree = @Degree,
            fieldOfStudy = @FieldOfStudy,
            institution = @Institution,
            startYear = @StartYear,
            endYear = @EndYear,
            grade = @Grade,
            isActive = @IsActive,
            sequence = @Sequence,
            lastModifiedBy = @UserName,
            lastModifiedOn = SYSUTCDATETIME()
        WHERE educationId = @EducationId AND userId = @UserId;

        IF @@ROWCOUNT = 0
        BEGIN
            COMMIT;
            SELECT 0 AS Success, 'Education not found' AS Message;
            RETURN;
        END;

        SET @Message = 'Education updated';
    END;

    -- Number the rows 1, 2, 3... again. The saved row goes before the row that had its
    -- position, or after it when moving down.
    WITH ordered AS
    (
        SELECT sequence, ROW_NUMBER() OVER (ORDER BY sequence,
            CASE WHEN educationId <> @EducationId THEN 1 WHEN @Sequence > @OldSequence THEN 2 ELSE 0 END,
            educationId) AS position
        FROM dbo.EducationMaster
        WHERE userId = @UserId
    )
    UPDATE ordered SET sequence = position WHERE sequence <> position;

    COMMIT;

    SELECT 1 AS Success, @Message AS Message, @EducationId AS EducationId;

    -- All rows, because their order may have changed
    EXEC dbo.usp_GetEducation @UserId;
END;
