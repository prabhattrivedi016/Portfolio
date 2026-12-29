-- Every row of the page tables belongs to one user. Existing rows go to the user who
-- created them, and "already added" rules now count per user.

ALTER TABLE dbo.NavigationMaster ADD userId INT NULL;
EXEC ('UPDATE t SET userId = u.userId FROM dbo.NavigationMaster t JOIN dbo.UserMaster u ON u.userName = t.createdBy');
EXEC ('ALTER TABLE dbo.NavigationMaster ALTER COLUMN userId INT NOT NULL');
ALTER TABLE dbo.NavigationMaster DROP CONSTRAINT UQ_NavigationMaster_url;
EXEC ('ALTER TABLE dbo.NavigationMaster ADD
    CONSTRAINT FK_NavigationMaster_UserMaster FOREIGN KEY (userId) REFERENCES dbo.UserMaster (userId),
    CONSTRAINT UQ_NavigationMaster_url UNIQUE (userId, url)');

ALTER TABLE dbo.SkillMaster ADD userId INT NULL;
EXEC ('UPDATE t SET userId = u.userId FROM dbo.SkillMaster t JOIN dbo.UserMaster u ON u.userName = t.createdBy');
EXEC ('ALTER TABLE dbo.SkillMaster ALTER COLUMN userId INT NOT NULL');
ALTER TABLE dbo.SkillMaster DROP CONSTRAINT UQ_SkillMaster_skillName;
EXEC ('ALTER TABLE dbo.SkillMaster ADD
    CONSTRAINT FK_SkillMaster_UserMaster FOREIGN KEY (userId) REFERENCES dbo.UserMaster (userId),
    CONSTRAINT UQ_SkillMaster_skillName UNIQUE (userId, skillName)');

ALTER TABLE dbo.ContactMaster ADD userId INT NULL;
EXEC ('UPDATE t SET userId = u.userId FROM dbo.ContactMaster t JOIN dbo.UserMaster u ON u.userName = t.createdBy');
EXEC ('ALTER TABLE dbo.ContactMaster ALTER COLUMN userId INT NOT NULL');
ALTER TABLE dbo.ContactMaster DROP CONSTRAINT UQ_ContactMaster_type_value;
EXEC ('ALTER TABLE dbo.ContactMaster ADD
    CONSTRAINT FK_ContactMaster_UserMaster FOREIGN KEY (userId) REFERENCES dbo.UserMaster (userId),
    CONSTRAINT UQ_ContactMaster_type_value UNIQUE (userId, contactTypeId, contactValue)');

ALTER TABLE dbo.EducationMaster ADD userId INT NULL;
EXEC ('UPDATE t SET userId = u.userId FROM dbo.EducationMaster t JOIN dbo.UserMaster u ON u.userName = t.createdBy');
EXEC ('ALTER TABLE dbo.EducationMaster ALTER COLUMN userId INT NOT NULL');
ALTER TABLE dbo.EducationMaster DROP CONSTRAINT UQ_EducationMaster_degree;
EXEC ('ALTER TABLE dbo.EducationMaster ADD
    CONSTRAINT FK_EducationMaster_UserMaster FOREIGN KEY (userId) REFERENCES dbo.UserMaster (userId),
    CONSTRAINT UQ_EducationMaster_degree UNIQUE (userId, degree, fieldOfStudy, institution)');

ALTER TABLE dbo.ExperienceMaster ADD userId INT NULL;
EXEC ('UPDATE t SET userId = u.userId FROM dbo.ExperienceMaster t JOIN dbo.UserMaster u ON u.userName = t.createdBy');
EXEC ('ALTER TABLE dbo.ExperienceMaster ALTER COLUMN userId INT NOT NULL');
ALTER TABLE dbo.ExperienceMaster DROP CONSTRAINT UQ_ExperienceMaster_job;
EXEC ('ALTER TABLE dbo.ExperienceMaster ADD
    CONSTRAINT FK_ExperienceMaster_UserMaster FOREIGN KEY (userId) REFERENCES dbo.UserMaster (userId),
    CONSTRAINT UQ_ExperienceMaster_job UNIQUE (userId, jobTitle, company, startDate)');

ALTER TABLE dbo.WorkMaster ADD userId INT NULL;
EXEC ('UPDATE t SET userId = u.userId FROM dbo.WorkMaster t JOIN dbo.UserMaster u ON u.userName = t.createdBy');
EXEC ('ALTER TABLE dbo.WorkMaster ALTER COLUMN userId INT NOT NULL');
ALTER TABLE dbo.WorkMaster DROP CONSTRAINT UQ_WorkMaster_projectName;
EXEC ('ALTER TABLE dbo.WorkMaster ADD
    CONSTRAINT FK_WorkMaster_UserMaster FOREIGN KEY (userId) REFERENCES dbo.UserMaster (userId),
    CONSTRAINT UQ_WorkMaster_projectName UNIQUE (userId, projectName)');

ALTER TABLE dbo.ObjectiveMaster ADD userId INT NULL;
EXEC ('UPDATE t SET userId = u.userId FROM dbo.ObjectiveMaster t JOIN dbo.UserMaster u ON u.userName = t.createdBy');
EXEC ('ALTER TABLE dbo.ObjectiveMaster ALTER COLUMN userId INT NOT NULL');
ALTER TABLE dbo.ObjectiveMaster DROP CONSTRAINT UQ_ObjectiveMaster_title;
EXEC ('ALTER TABLE dbo.ObjectiveMaster ADD
    CONSTRAINT FK_ObjectiveMaster_UserMaster FOREIGN KEY (userId) REFERENCES dbo.UserMaster (userId),
    CONSTRAINT UQ_ObjectiveMaster_title UNIQUE (userId, title)');

ALTER TABLE dbo.BasicDetailsMaster ADD userId INT NULL;
EXEC ('UPDATE t SET userId = u.userId FROM dbo.BasicDetailsMaster t JOIN dbo.UserMaster u ON u.userName = t.createdBy');
EXEC ('ALTER TABLE dbo.BasicDetailsMaster ALTER COLUMN userId INT NOT NULL');
ALTER TABLE dbo.BasicDetailsMaster DROP CONSTRAINT UQ_BasicDetailsMaster_name;
EXEC ('ALTER TABLE dbo.BasicDetailsMaster ADD
    CONSTRAINT FK_BasicDetailsMaster_UserMaster FOREIGN KEY (userId) REFERENCES dbo.UserMaster (userId),
    CONSTRAINT UQ_BasicDetailsMaster_name UNIQUE (userId, fullName, designation)');
