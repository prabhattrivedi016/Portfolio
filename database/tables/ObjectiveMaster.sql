-- Career objectives shown on the Objective page.
CREATE TABLE dbo.ObjectiveMaster
(
    objectiveId    INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_ObjectiveMaster PRIMARY KEY,
    uniqueId       UNIQUEIDENTIFIER NOT NULL
        CONSTRAINT DF_ObjectiveMaster_uniqueId DEFAULT NEWID()
        CONSTRAINT UQ_ObjectiveMaster_uniqueId UNIQUE,
    title          NVARCHAR(100) NOT NULL CONSTRAINT UQ_ObjectiveMaster_title UNIQUE,
    description    NVARCHAR(2000) NOT NULL,
    isActive       BIT NOT NULL CONSTRAINT DF_ObjectiveMaster_isActive DEFAULT 1,
    sequence       INT NOT NULL,  -- position on the page, from 1
    createdBy      VARCHAR(50) NOT NULL, -- UserMaster.userName
    createdOn      DATETIME2(0) NOT NULL CONSTRAINT DF_ObjectiveMaster_createdOn DEFAULT SYSUTCDATETIME(),
    lastModifiedBy VARCHAR(50) NULL,     -- UserMaster.userName
    lastModifiedOn DATETIME2(0) NULL
);
