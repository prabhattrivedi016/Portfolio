-- Work experience shown on the Experience page.
CREATE TABLE dbo.ExperienceMaster
(
    experienceId   INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_ExperienceMaster PRIMARY KEY,
    uniqueId       UNIQUEIDENTIFIER NOT NULL
        CONSTRAINT DF_ExperienceMaster_uniqueId DEFAULT NEWID()
        CONSTRAINT UQ_ExperienceMaster_uniqueId UNIQUE,
    jobTitle       NVARCHAR(100) NOT NULL,
    company        NVARCHAR(200) NOT NULL,
    location       NVARCHAR(100) NOT NULL CONSTRAINT DF_ExperienceMaster_location DEFAULT '',
    startDate      DATE NOT NULL, -- first day of the month
    endDate        DATE NULL,     -- first day of the month; NULL for the current job
    description    NVARCHAR(1000) NOT NULL CONSTRAINT DF_ExperienceMaster_description DEFAULT '',
    isActive       BIT NOT NULL CONSTRAINT DF_ExperienceMaster_isActive DEFAULT 1,
    sequence       INT NOT NULL,  -- position on the page, from 1
    createdBy      VARCHAR(50) NOT NULL, -- UserMaster.userName
    createdOn      DATETIME2(0) NOT NULL CONSTRAINT DF_ExperienceMaster_createdOn DEFAULT SYSUTCDATETIME(),
    lastModifiedBy VARCHAR(50) NULL,     -- UserMaster.userName
    lastModifiedOn DATETIME2(0) NULL,
    CONSTRAINT UQ_ExperienceMaster_job UNIQUE (jobTitle, company, startDate),
    CONSTRAINT CK_ExperienceMaster_dates CHECK (endDate >= startDate)
);
