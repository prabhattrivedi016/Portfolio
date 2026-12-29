-- Rows of one user. @EducationId = 0: all of them. @EducationId > 0: only that row.
CREATE OR ALTER PROCEDURE dbo.usp_GetEducation
    @UserId INT,
    @EducationId INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT educationId, uniqueId, degree, fieldOfStudy, institution, startYear, endYear,
           grade, isActive, sequence, createdBy, createdOn, lastModifiedBy, lastModifiedOn
    FROM dbo.EducationMaster
    WHERE userId = @UserId AND (@EducationId = 0 OR educationId = @EducationId)
    ORDER BY sequence;
END;
