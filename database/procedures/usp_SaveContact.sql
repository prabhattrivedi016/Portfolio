-- @ContactId = 0: create. @ContactId > 0: update that row.
CREATE OR ALTER PROCEDURE dbo.usp_SaveContact
    @ContactId INT,
    @ContactTypeId INT,
    @ContactValue NVARCHAR(200),
    @IsActive BIT,
    @Sequence INT, -- position in the list; the other rows move to make room
    @UserId INT, -- owner of the row; other users can't change it
    @UserName VARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON; -- undo everything if one step fails

    DECLARE @Message VARCHAR(50);

    IF NOT EXISTS (SELECT 1 FROM dbo.PickListMaster
                   WHERE pickListId = @ContactTypeId AND name = 'contactType')
    BEGIN
        SELECT 0 AS Success, 'Contact type not found' AS Message;
        RETURN;
    END;

    IF EXISTS (SELECT 1 FROM dbo.ContactMaster
               WHERE userId = @UserId AND contactTypeId = @ContactTypeId AND contactValue = @ContactValue
                 AND contactId <> @ContactId)
    BEGIN
        SELECT 0 AS Success, 'This contact is already added' AS Message;
        RETURN;
    END;

    DECLARE @OldSequence INT =
        (SELECT sequence FROM dbo.ContactMaster WHERE contactId = @ContactId AND userId = @UserId);

    BEGIN TRANSACTION;

    IF @ContactId = 0
    BEGIN
        INSERT INTO dbo.ContactMaster (contactTypeId, contactValue, isActive, sequence, userId, createdBy)
        VALUES (@ContactTypeId, @ContactValue, @IsActive, @Sequence, @UserId, @UserName);

        SET @ContactId = SCOPE_IDENTITY();
        SET @Message = 'Contact created';
    END
    ELSE
    BEGIN
        UPDATE dbo.ContactMaster
        SET contactTypeId = @ContactTypeId,
            contactValue = @ContactValue,
            isActive = @IsActive,
            sequence = @Sequence,
            lastModifiedBy = @UserName,
            lastModifiedOn = SYSUTCDATETIME()
        WHERE contactId = @ContactId AND userId = @UserId;

        IF @@ROWCOUNT = 0
        BEGIN
            COMMIT;
            SELECT 0 AS Success, 'Contact not found' AS Message;
            RETURN;
        END;

        SET @Message = 'Contact updated';
    END;

    -- Number the rows 1, 2, 3... again. The saved row goes before the row that had its
    -- position, or after it when moving down.
    WITH ordered AS
    (
        SELECT sequence, ROW_NUMBER() OVER (ORDER BY sequence,
            CASE WHEN contactId <> @ContactId THEN 1 WHEN @Sequence > @OldSequence THEN 2 ELSE 0 END,
            contactId) AS position
        FROM dbo.ContactMaster
        WHERE userId = @UserId
    )
    UPDATE ordered SET sequence = position WHERE sequence <> position;

    COMMIT;

    SELECT 1 AS Success, @Message AS Message, @ContactId AS ContactId;

    -- All rows, because their order may have changed
    EXEC dbo.usp_GetContact @UserId;
END;
