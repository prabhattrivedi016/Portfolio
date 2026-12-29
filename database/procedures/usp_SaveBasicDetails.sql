-- @BasicDetailsId = 0: create. @BasicDetailsId > 0: update that row.
CREATE OR ALTER PROCEDURE dbo.usp_SaveBasicDetails
    @BasicDetailsId INT,
    @FullName NVARCHAR(100),
    @Designation NVARCHAR(100),
    @DateOfBirth DATE,
    @GenderId INT,
    @Address NVARCHAR(300),
    @About NVARCHAR(2000),
    @IsActive BIT,
    @Sequence INT, -- position in the list; the other rows move to make room
    @UserId INT, -- owner of the row; other users can't change it
    @UserName VARCHAR(50),
    @Photo VARCHAR(MAX) = NULL -- NULL keeps the saved photo, '' removes it
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON; -- undo everything if one step fails

    DECLARE @Message VARCHAR(50);

    IF @GenderId IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM dbo.PickListMaster
                       WHERE pickListId = @GenderId AND name = 'gender')
    BEGIN
        SELECT 0 AS Success, 'Gender not found' AS Message;
        RETURN;
    END;

    IF EXISTS (SELECT 1 FROM dbo.BasicDetailsMaster
               WHERE userId = @UserId AND fullName = @FullName AND designation = @Designation
                 AND basicDetailsId <> @BasicDetailsId)
    BEGIN
        SELECT 0 AS Success, 'These details are already added' AS Message;
        RETURN;
    END;

    DECLARE @OldSequence INT =
        (SELECT sequence FROM dbo.BasicDetailsMaster WHERE basicDetailsId = @BasicDetailsId AND userId = @UserId);

    BEGIN TRANSACTION;

    IF @BasicDetailsId = 0
    BEGIN
        INSERT INTO dbo.BasicDetailsMaster
            (fullName, designation, dateOfBirth, genderId, address, about, photo, isActive, sequence, userId, createdBy)
        VALUES
            (@FullName, @Designation, @DateOfBirth, @GenderId, @Address, @About, ISNULL(@Photo, ''), @IsActive, @Sequence, @UserId, @UserName);

        SET @BasicDetailsId = SCOPE_IDENTITY();
        SET @Message = 'Details created';
    END
    ELSE
    BEGIN
        UPDATE dbo.BasicDetailsMaster
        SET fullName = @FullName,
            designation = @Designation,
            dateOfBirth = @DateOfBirth,
            genderId = @GenderId,
            address = @Address,
            about = @About,
            photo = ISNULL(@Photo, photo),
            isActive = @IsActive,
            sequence = @Sequence,
            lastModifiedBy = @UserName,
            lastModifiedOn = SYSUTCDATETIME()
        WHERE basicDetailsId = @BasicDetailsId AND userId = @UserId;

        IF @@ROWCOUNT = 0
        BEGIN
            COMMIT;
            SELECT 0 AS Success, 'Details not found' AS Message;
            RETURN;
        END;

        SET @Message = 'Details updated';
    END;

    -- Number the rows 1, 2, 3... again. The saved row goes before the row that had its
    -- position, or after it when moving down.
    WITH ordered AS
    (
        SELECT sequence, ROW_NUMBER() OVER (ORDER BY sequence,
            CASE WHEN basicDetailsId <> @BasicDetailsId THEN 1 WHEN @Sequence > @OldSequence THEN 2 ELSE 0 END,
            basicDetailsId) AS position
        FROM dbo.BasicDetailsMaster
        WHERE userId = @UserId
    )
    UPDATE ordered SET sequence = position WHERE sequence <> position;

    COMMIT;

    SELECT 1 AS Success, @Message AS Message, @BasicDetailsId AS BasicDetailsId;

    -- All rows, because their order may have changed
    EXEC dbo.usp_GetBasicDetails @UserId;
END;
