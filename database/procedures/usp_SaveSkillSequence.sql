-- Saves the order set by drag and drop. @SkillIds: every skill of the user in the
-- new order, as a JSON list such as [3,1,2]. "Modified by" stays as it is, the same as
-- for rows that move when another row is saved.
CREATE OR ALTER PROCEDURE dbo.usp_SaveSkillSequence
    @SkillIds NVARCHAR(MAX),
    @UserId INT -- owner of the rows; other users can't change them
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON; -- undo everything if one step fails

    DECLARE @Order TABLE (skillId INT PRIMARY KEY, position INT NOT NULL);
    INSERT INTO @Order (skillId, position)
    SELECT CONVERT(INT, value), CONVERT(INT, [key]) + 1 FROM OPENJSON(@SkillIds);

    BEGIN TRANSACTION;

    -- The list must hold exactly the rows the user has now
    IF EXISTS (SELECT 1
               FROM (SELECT skillId FROM dbo.SkillMaster WITH (UPDLOCK, HOLDLOCK)
                     WHERE userId = @UserId) s
               FULL JOIN @Order o ON o.skillId = s.skillId
               WHERE s.skillId IS NULL OR o.skillId IS NULL)
    BEGIN
        COMMIT;
        SELECT 0 AS Success, 'The list has changed. Refresh the page and try again.' AS Message;
        RETURN;
    END;

    UPDATE s
    SET sequence = o.position
    FROM dbo.SkillMaster s
    JOIN @Order o ON o.skillId = s.skillId
    WHERE s.userId = @UserId AND s.sequence <> o.position;

    COMMIT;

    SELECT 1 AS Success, 'Sequence saved' AS Message;

    EXEC dbo.usp_GetSkill @UserId;
END;
