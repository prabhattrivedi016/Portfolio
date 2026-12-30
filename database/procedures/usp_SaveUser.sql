-- @UserId = 0: create. @UserId > 0: update that user.
CREATE OR ALTER PROCEDURE dbo.usp_SaveUser
    @UserId INT,
    @UserName VARCHAR(50),
    @Password VARCHAR(128), -- NULL keeps the password of an existing user
    @FirstName VARCHAR(50),
    @MiddleName VARCHAR(50),
    @LastName VARCHAR(50),
    @Gender VARCHAR(10),
    @DateOfBirth DATE,
    @Contact VARCHAR(10),
    @Email VARCHAR(100),
    @Address VARCHAR(100),
    @Github VARCHAR(70),
    @LinkedIn VARCHAR(70),
    @IsActive BIT,
    @SavedById INT, -- the logged-in user
    @SavedByName VARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON; -- undo everything if one step fails

    DECLARE @Message VARCHAR(50);

    IF @UserId = 0 AND ISNULL(@Password, '') = ''
        SET @Message = 'Password is required';
    ELSE IF @UserId = @SavedById AND @IsActive = 0
        SET @Message = 'You can''t deactivate your own account';

    IF @Message IS NOT NULL
    BEGIN
        SELECT 0 AS Success, @Message AS Message;
        RETURN;
    END;

    BEGIN TRANSACTION;

    -- The lock stops two saves from taking the same username or email
    IF EXISTS (SELECT 1 FROM dbo.UserMaster WITH (UPDLOCK, HOLDLOCK)
               WHERE userName = @UserName AND userId <> @UserId)
        SET @Message = 'This username is already used';
    ELSE IF @Email <> '' AND EXISTS (SELECT 1 FROM dbo.UserMaster WITH (UPDLOCK, HOLDLOCK)
                                     WHERE email = @Email AND userId <> @UserId)
        SET @Message = 'This email is already used';
    ELSE IF @UserId > 0 AND NOT EXISTS (SELECT 1 FROM dbo.UserMaster WHERE userId = @UserId)
        SET @Message = 'User not found';

    IF @Message IS NOT NULL
    BEGIN
        COMMIT;
        SELECT 0 AS Success, @Message AS Message;
        RETURN;
    END;

    IF @UserId = 0
    BEGIN
        INSERT INTO dbo.UserMaster
            (userName, password, firstName, middleName, lastName, gender, dob, contact, email,
             address, github, linkedIn, isActive, createdBy)
        VALUES
            (@UserName, @Password, @FirstName, @MiddleName, @LastName, @Gender, @DateOfBirth, @Contact, @Email,
             @Address, @Github, @LinkedIn, @IsActive, @SavedByName);

        SET @UserId = SCOPE_IDENTITY();
        SET @Message = 'User created';

        -- Same sidebar as the one who adds the user, without User Master
        INSERT INTO dbo.NavigationMaster (subMenuName, url, isActive, isVisible, sequence, userId, createdBy)
        SELECT subMenuName, url, isActive, isVisible, ROW_NUMBER() OVER (ORDER BY sequence), @UserId, @SavedByName
        FROM dbo.NavigationMaster
        WHERE userId = @SavedById AND url NOT IN ('/userMaster', 'userMaster');
    END
    ELSE
    BEGIN
        UPDATE dbo.UserMaster
        SET userName = @UserName,
            password = ISNULL(@Password, password),
            firstName = @FirstName,
            middleName = @MiddleName,
            lastName = @LastName,
            gender = @Gender,
            dob = @DateOfBirth,
            contact = @Contact,
            email = @Email,
            address = @Address,
            github = @Github,
            linkedIn = @LinkedIn,
            isActive = @IsActive,
            lastModifiedBy = @SavedByName,
            lastModifiedOn = SYSUTCDATETIME()
        WHERE userId = @UserId;

        SET @Message = 'User updated';
    END;

    COMMIT;

    SELECT 1 AS Success, @Message AS Message, @UserId AS UserId;

    EXEC dbo.usp_GetUser;
END;
