-- Rows of one user. @ContactId = 0: all of them. @ContactId > 0: only that row.
CREATE OR ALTER PROCEDURE dbo.usp_GetContact
    @UserId INT,
    @ContactId INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT c.contactId, c.uniqueId, c.contactTypeId, p.value AS contactType,
           c.contactValue, c.isActive, c.sequence,
           c.createdBy, c.createdOn, c.lastModifiedBy, c.lastModifiedOn
    FROM dbo.ContactMaster c
    JOIN dbo.PickListMaster p ON p.pickListId = c.contactTypeId
    WHERE c.userId = @UserId AND (@ContactId = 0 OR c.contactId = @ContactId)
    ORDER BY c.sequence;
END;
