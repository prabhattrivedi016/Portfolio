-- Projects shown on the Work page.
CREATE TABLE dbo.WorkMaster
(
    workId         INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_WorkMaster PRIMARY KEY,
    uniqueId       UNIQUEIDENTIFIER NOT NULL
        CONSTRAINT DF_WorkMaster_uniqueId DEFAULT NEWID()
        CONSTRAINT UQ_WorkMaster_uniqueId UNIQUE,
    projectName    NVARCHAR(100) NOT NULL CONSTRAINT UQ_WorkMaster_projectName UNIQUE,
    role           NVARCHAR(100) NOT NULL CONSTRAINT DF_WorkMaster_role DEFAULT '',
    technologies   NVARCHAR(300) NOT NULL CONSTRAINT DF_WorkMaster_technologies DEFAULT '',
    liveUrl        NVARCHAR(300) NOT NULL CONSTRAINT DF_WorkMaster_liveUrl DEFAULT '',
    codeUrl        NVARCHAR(300) NOT NULL CONSTRAINT DF_WorkMaster_codeUrl DEFAULT '',
    description    NVARCHAR(1000) NOT NULL CONSTRAINT DF_WorkMaster_description DEFAULT '',
    isActive       BIT NOT NULL CONSTRAINT DF_WorkMaster_isActive DEFAULT 1,
    sequence       INT NOT NULL,  -- position on the page, from 1
    createdBy      VARCHAR(50) NOT NULL, -- UserMaster.userName
    createdOn      DATETIME2(0) NOT NULL CONSTRAINT DF_WorkMaster_createdOn DEFAULT SYSUTCDATETIME(),
    lastModifiedBy VARCHAR(50) NULL,     -- UserMaster.userName
    lastModifiedOn DATETIME2(0) NULL
);
