-- @SkillId = 0: create. @SkillId > 0: update that row.
CREATE OR ALTER PROCEDURE dbo.usp_SaveSkill
    @SkillId INT,
    @SkillName NVARCHAR(100),
    @SkillGroupId INT,
    @SkillLevel TINYINT,
    @ExperienceYears TINYINT,
    @Description NVARCHAR(500),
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
                   WHERE pickListId = @SkillGroupId AND name = 'skillGroup')
    BEGIN
        SELECT 0 AS Success, 'Group not found' AS Message;
        RETURN;
    END;

    IF EXISTS (SELECT 1 FROM dbo.SkillMaster
               WHERE userId = @UserId AND skillName = @SkillName AND skillId <> @SkillId)
    BEGIN
        SELECT 0 AS Success, 'This skill is already added' AS Message;
        RETURN;
    END;

    DECLARE @OldSequence INT =
        (SELECT sequence FROM dbo.SkillMaster WHERE skillId = @SkillId AND userId = @UserId);

    BEGIN TRANSACTION;

    IF @SkillId = 0
    BEGIN
        INSERT INTO dbo.SkillMaster
            (skillName, skillGroupId, skillLevel, experienceYears, description, isActive, sequence, userId, createdBy)
        VALUES
            (@SkillName, @SkillGroupId, @SkillLevel, @ExperienceYears, @Description, @IsActive, @Sequence, @UserId, @UserName);

        SET @SkillId = SCOPE_IDENTITY();
        SET @Message = 'Skill created';
    END
    ELSE
    BEGIN
        UPDATE dbo.SkillMaster
        SET skillName = @SkillName,
            skillGroupId = @SkillGroupId,
            skillLevel = @SkillLevel,
            experienceYears = @ExperienceYears,
            description = @Description,
            isActive = @IsActive,
            sequence = @Sequence,
            lastModifiedBy = @UserName,
            lastModifiedOn = SYSUTCDATETIME()
        WHERE skillId = @SkillId AND userId = @UserId;

        IF @@ROWCOUNT = 0
        BEGIN
            COMMIT;
            SELECT 0 AS Success, 'Skill not found' AS Message;
            RETURN;
        END;

        SET @Message = 'Skill updated';
    END;

    -- Number the rows 1, 2, 3... again. The saved row goes before the row that had its
    -- position, or after it when moving down.
    WITH ordered AS
    (
        SELECT sequence, ROW_NUMBER() OVER (ORDER BY sequence,
            CASE WHEN skillId <> @SkillId THEN 1 WHEN @Sequence > @OldSequence THEN 2 ELSE 0 END,
            skillId) AS position
        FROM dbo.SkillMaster
        WHERE userId = @UserId
    )
    UPDATE ordered SET sequence = position WHERE sequence <> position;

    COMMIT;

    SELECT 1 AS Success, @Message AS Message, @SkillId AS SkillId;

    -- All rows, because their order may have changed
    EXEC dbo.usp_GetSkill @UserId;
END;
