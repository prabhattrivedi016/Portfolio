-- Skills shown on the Skills page.
CREATE TABLE dbo.SkillMaster
(
    skillId         INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_SkillMaster PRIMARY KEY,
    uniqueId        UNIQUEIDENTIFIER NOT NULL
        CONSTRAINT DF_SkillMaster_uniqueId DEFAULT NEWID()
        CONSTRAINT UQ_SkillMaster_uniqueId UNIQUE,
    skillName       NVARCHAR(100) NOT NULL CONSTRAINT UQ_SkillMaster_skillName UNIQUE,
    skillGroupId    INT NOT NULL -- a 'skillGroup' row in PickListMaster
        CONSTRAINT FK_SkillMaster_PickListMaster REFERENCES dbo.PickListMaster (pickListId),
    skillLevel      TINYINT NULL -- 1 Beginner, 2 Basic, 3 Good, 4 Strong, 5 Expert; NULL when not given
        CONSTRAINT CK_SkillMaster_skillLevel CHECK (skillLevel BETWEEN 1 AND 5),
    experienceYears TINYINT NOT NULL,
    description     NVARCHAR(500) NOT NULL CONSTRAINT DF_SkillMaster_description DEFAULT '',
    isActive        BIT NOT NULL CONSTRAINT DF_SkillMaster_isActive DEFAULT 1,
    createdBy       VARCHAR(50) NOT NULL, -- UserMaster.userName
    createdOn       DATETIME2(0) NOT NULL CONSTRAINT DF_SkillMaster_createdOn DEFAULT SYSUTCDATETIME(),
    lastModifiedBy  VARCHAR(50) NULL,     -- UserMaster.userName
    lastModifiedOn  DATETIME2(0) NULL
);
