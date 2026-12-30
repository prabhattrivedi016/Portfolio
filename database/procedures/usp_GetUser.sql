-- Every user, without the password. @UserId > 0: only that one.
CREATE OR ALTER PROCEDURE dbo.usp_GetUser
    @UserId INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT userId, uniqueId, userName, firstName, middleName, lastName, gender,
           CONVERT(CHAR(10), dob, 23) AS dateOfBirth, contact, email, address, github, linkedIn,
           CONVERT(BIT, ISNULL(isActive, 0)) AS isActive, createdBy, createdOn, lastModifiedBy, lastModifiedOn
    FROM dbo.UserMaster
    WHERE @UserId = 0 OR userId = @UserId
    ORDER BY userId;
END;
