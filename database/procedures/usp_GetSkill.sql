-- Rows of one user. @SkillId = 0: all of them. @SkillId > 0: only that row.
CREATE OR ALTER PROCEDURE dbo.usp_GetSkill
    @UserId INT,
    @SkillId INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT s.skillId, s.uniqueId, s.skillName, s.skillGroupId, p.value AS skillGroup,
           s.skillLevel, s.experienceYears, s.description, s.isActive, s.sequence,
           s.createdBy, s.createdOn, s.lastModifiedBy, s.lastModifiedOn
    FROM dbo.SkillMaster s
    JOIN dbo.PickListMaster p ON p.pickListId = s.skillGroupId
    WHERE s.userId = @UserId AND (@SkillId = 0 OR s.skillId = @SkillId)
    -- Groups stay together, placed by their first skill
    ORDER BY MIN(s.sequence) OVER (PARTITION BY s.skillGroupId), s.sequence;
END;
