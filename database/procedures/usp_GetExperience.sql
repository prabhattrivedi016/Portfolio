-- Rows of one user. @ExperienceId = 0: all of them. @ExperienceId > 0: only that row.
CREATE OR ALTER PROCEDURE dbo.usp_GetExperience
    @UserId INT,
    @ExperienceId INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT experienceId, uniqueId, jobTitle, company, location, startDate, endDate,
           description, isActive, sequence, createdBy, createdOn, lastModifiedBy, lastModifiedOn
    FROM dbo.ExperienceMaster
    WHERE userId = @UserId AND (@ExperienceId = 0 OR experienceId = @ExperienceId)
    ORDER BY sequence;
END;
