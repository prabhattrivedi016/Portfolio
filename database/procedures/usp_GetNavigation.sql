-- Rows of one user. @NavigationId = 0: all of them. @NavigationId > 0: only that row.
CREATE OR ALTER PROCEDURE dbo.usp_GetNavigation
    @UserId INT,
    @NavigationId INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT navigationId, uniqueId, subMenuName, url, isActive, isVisible, sequence,
           createdBy, createdOn, lastModifiedBy, lastModifiedOn
    FROM dbo.NavigationMaster
    WHERE userId = @UserId AND (@NavigationId = 0 OR navigationId = @NavigationId)
    ORDER BY sequence;
END;
