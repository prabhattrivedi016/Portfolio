-- Rows of one user. @ObjectiveId = 0: all of them. @ObjectiveId > 0: only that row.
CREATE OR ALTER PROCEDURE dbo.usp_GetObjective
    @UserId INT,
    @ObjectiveId INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT objectiveId, uniqueId, title, description, isActive, sequence, createdBy, createdOn, lastModifiedBy, lastModifiedOn
    FROM dbo.ObjectiveMaster
    WHERE userId = @UserId AND (@ObjectiveId = 0 OR objectiveId = @ObjectiveId)
    ORDER BY sequence;
END;
