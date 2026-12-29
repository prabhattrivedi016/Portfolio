CREATE PROCEDURE dbo.usp_UserLogout
    @UserId INT,
    @SessionId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.loginHistory
    SET logoutOn = SYSUTCDATETIME(),
        logoutType = 'USER',
        isActive = 0,
        modifiedOn = SYSUTCDATETIME()
    WHERE userId = @UserId
      AND sessionId = @SessionId
      AND logoutOn IS NULL;

    IF @@ROWCOUNT = 1
        SELECT 1 AS Success, 'Logout successful' AS Message;
    ELSE
        SELECT 0 AS Success, 'Session not found or already logged out' AS Message;
END;
