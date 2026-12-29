-- Contacts shown on the Contacts page.
CREATE TABLE dbo.ContactMaster
(
    contactId      INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_ContactMaster PRIMARY KEY,
    uniqueId       UNIQUEIDENTIFIER NOT NULL
        CONSTRAINT DF_ContactMaster_uniqueId DEFAULT NEWID()
        CONSTRAINT UQ_ContactMaster_uniqueId UNIQUE,
    contactTypeId  INT NOT NULL -- a 'contactType' row in PickListMaster
        CONSTRAINT FK_ContactMaster_PickListMaster REFERENCES dbo.PickListMaster (pickListId),
    contactValue   NVARCHAR(200) NOT NULL, -- email address, number or link
    isActive       BIT NOT NULL CONSTRAINT DF_ContactMaster_isActive DEFAULT 1,
    createdBy      VARCHAR(50) NOT NULL, -- UserMaster.userName
    createdOn      DATETIME2(0) NOT NULL CONSTRAINT DF_ContactMaster_createdOn DEFAULT SYSUTCDATETIME(),
    lastModifiedBy VARCHAR(50) NULL,     -- UserMaster.userName
    lastModifiedOn DATETIME2(0) NULL,
    CONSTRAINT UQ_ContactMaster_type_value UNIQUE (contactTypeId, contactValue)
);
