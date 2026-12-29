-- Education shown on the Education page.
CREATE TABLE dbo.EducationMaster
(
    educationId    INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_EducationMaster PRIMARY KEY,
    uniqueId       UNIQUEIDENTIFIER NOT NULL
        CONSTRAINT DF_EducationMaster_uniqueId DEFAULT NEWID()
        CONSTRAINT UQ_EducationMaster_uniqueId UNIQUE,
    degree         NVARCHAR(100) NOT NULL,
    fieldOfStudy   NVARCHAR(100) NOT NULL CONSTRAINT DF_EducationMaster_fieldOfStudy DEFAULT '',
    institution    NVARCHAR(200) NOT NULL,
    startYear      SMALLINT NOT NULL,
    endYear        SMALLINT NULL, -- NULL while still studying
    grade          NVARCHAR(50) NOT NULL CONSTRAINT DF_EducationMaster_grade DEFAULT '',
    isActive       BIT NOT NULL CONSTRAINT DF_EducationMaster_isActive DEFAULT 1,
    createdBy      VARCHAR(50) NOT NULL, -- UserMaster.userName
    createdOn      DATETIME2(0) NOT NULL CONSTRAINT DF_EducationMaster_createdOn DEFAULT SYSUTCDATETIME(),
    lastModifiedBy VARCHAR(50) NULL,     -- UserMaster.userName
    lastModifiedOn DATETIME2(0) NULL,
    CONSTRAINT UQ_EducationMaster_degree UNIQUE (degree, fieldOfStudy, institution),
    CONSTRAINT CK_EducationMaster_years CHECK (endYear >= startYear)
);
