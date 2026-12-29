CREATE   PROCEDURE dbo.usp_UserLogin
    @Username NVARCHAR(50),
    @Password NVARCHAR(128)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @UserId INT;

    -- 1. Check the username and password
    --    (COLLATE makes the password case-sensitive)
    SELECT @UserId = UserId
    FROM dbo.UserMaster
    WHERE Username = @Username
      AND Password = @Password COLLATE Latin1_General_BIN2
      AND IsActive = 1;

    -- 2. No match: stop here
    IF @UserId IS NULL
    BEGIN
        SELECT 0 AS Success, 'Invalid username or password' AS Message;
        RETURN;
    END;

    -- 3. Create a random refresh token
    DECLARE @RefreshToken VARCHAR(64) = CONVERT(VARCHAR(64), CRYPT_GEN_RANDOM(32), 2);

    -- 4. Save the login
    INSERT INTO dbo.loginHistory (userId, refreshTokenHash, refreshTokenExpiresOn)
    VALUES (@UserId, HASHBYTES('SHA2_256', @RefreshToken), DATEADD(DAY, 7, SYSUTCDATETIME()));

    -- 5. Return the result
    SELECT 1 AS Success, 'Login successful' AS Message,
           @UserId AS UserId, @RefreshToken AS RefreshToken;
END;
