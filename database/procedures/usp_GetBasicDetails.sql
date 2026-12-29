-- Rows of one user. @BasicDetailsId = 0: all of them. @BasicDetailsId > 0: only that row.
CREATE OR ALTER PROCEDURE dbo.usp_GetBasicDetails
    @UserId INT,
    @BasicDetailsId INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT b.basicDetailsId, b.uniqueId, b.fullName, b.designation, b.dateOfBirth,
           b.genderId, p.value AS gender, b.address, b.about, b.photo, b.isActive, b.sequence,
           b.createdBy, b.createdOn, b.lastModifiedBy, b.lastModifiedOn
    FROM dbo.BasicDetailsMaster b
    LEFT JOIN dbo.PickListMaster p ON p.pickListId = b.genderId
    WHERE b.userId = @UserId AND (@BasicDetailsId = 0 OR b.basicDetailsId = @BasicDetailsId)
    ORDER BY b.sequence;
END;
