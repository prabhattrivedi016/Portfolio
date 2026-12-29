-- Personal details shown on the Basic Details page.
CREATE TABLE dbo.BasicDetailsMaster
(
    basicDetailsId INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_BasicDetailsMaster PRIMARY KEY,
    uniqueId       UNIQUEIDENTIFIER NOT NULL
        CONSTRAINT DF_BasicDetailsMaster_uniqueId DEFAULT NEWID()
        CONSTRAINT UQ_BasicDetailsMaster_uniqueId UNIQUE,
    fullName       NVARCHAR(100) NOT NULL,
    designation    NVARCHAR(100) NOT NULL,
    dateOfBirth    DATE NULL,
    genderId       INT NULL -- a 'gender' row in PickListMaster
        CONSTRAINT FK_BasicDetailsMaster_PickListMaster REFERENCES dbo.PickListMaster (pickListId),
    address        NVARCHAR(300) NOT NULL CONSTRAINT DF_BasicDetailsMaster_address DEFAULT '',
    about          NVARCHAR(2000) NOT NULL CONSTRAINT DF_BasicDetailsMaster_about DEFAULT '',
    isActive       BIT NOT NULL CONSTRAINT DF_BasicDetailsMaster_isActive DEFAULT 1,
    sequence       INT NOT NULL,  -- position on the page, from 1
    createdBy      VARCHAR(50) NOT NULL, -- UserMaster.userName
    createdOn      DATETIME2(0) NOT NULL CONSTRAINT DF_BasicDetailsMaster_createdOn DEFAULT SYSUTCDATETIME(),
    lastModifiedBy VARCHAR(50) NULL,     -- UserMaster.userName
    lastModifiedOn DATETIME2(0) NULL,
    CONSTRAINT UQ_BasicDetailsMaster_name UNIQUE (fullName, designation)
);
