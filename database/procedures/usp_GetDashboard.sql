-- Numbers and latest changes of one user, for the Dashboard page.
CREATE OR ALTER PROCEDURE dbo.usp_GetDashboard
    @UserId INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Rows TABLE
    (
        section   VARCHAR(20) NOT NULL, -- key in src/config/sections.ts
        title     NVARCHAR(200) NOT NULL,
        isActive  BIT NOT NULL,
        action    VARCHAR(10) NOT NULL,
        changedBy VARCHAR(50) NOT NULL,
        changedOn DATETIME2(0) NOT NULL
    );

    INSERT INTO @Rows (section, title, isActive, action, changedBy, changedOn)
    SELECT section, title, isActive,
           CASE WHEN lastModifiedOn IS NULL THEN 'Added' ELSE 'Updated' END,
           COALESCE(lastModifiedBy, createdBy), COALESCE(lastModifiedOn, createdOn)
    FROM
    (
        SELECT 'navigation' AS section, subMenuName AS title, isActive, createdBy, createdOn, lastModifiedBy, lastModifiedOn
        FROM dbo.NavigationMaster WHERE userId = @UserId
        UNION ALL
        SELECT 'work' AS section, projectName AS title, isActive, createdBy, createdOn, lastModifiedBy, lastModifiedOn
        FROM dbo.WorkMaster WHERE userId = @UserId
        UNION ALL
        SELECT 'experience' AS section, jobTitle AS title, isActive, createdBy, createdOn, lastModifiedBy, lastModifiedOn
        FROM dbo.ExperienceMaster WHERE userId = @UserId
        UNION ALL
        SELECT 'skills' AS section, skillName AS title, isActive, createdBy, createdOn, lastModifiedBy, lastModifiedOn
        FROM dbo.SkillMaster WHERE userId = @UserId
        UNION ALL
        SELECT 'contacts' AS section, contactValue AS title, isActive, createdBy, createdOn, lastModifiedBy, lastModifiedOn
        FROM dbo.ContactMaster WHERE userId = @UserId
        UNION ALL
        SELECT 'education' AS section, degree AS title, isActive, createdBy, createdOn, lastModifiedBy, lastModifiedOn
        FROM dbo.EducationMaster WHERE userId = @UserId
        UNION ALL
        SELECT 'objective' AS section, title AS title, isActive, createdBy, createdOn, lastModifiedBy, lastModifiedOn
        FROM dbo.ObjectiveMaster WHERE userId = @UserId
        UNION ALL
        SELECT 'basicDetails' AS section, fullName AS title, isActive, createdBy, createdOn, lastModifiedBy, lastModifiedOn
        FROM dbo.BasicDetailsMaster WHERE userId = @UserId
    ) AS allRows;

    -- 1. Rows in each section; a section without rows is not returned
    SELECT section, COUNT(*) AS total, SUM(CASE WHEN isActive = 1 THEN 1 ELSE 0 END) AS active
    FROM @Rows
    GROUP BY section;

    -- 2. Latest changes
    SELECT TOP (8) section, title, action, changedBy, changedOn
    FROM @Rows
    ORDER BY changedOn DESC, section, title;
END;
