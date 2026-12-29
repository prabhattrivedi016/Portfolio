-- Sub-menus shown on the Navigation Pane page.
CREATE TABLE dbo.NavigationMaster
(
    navigationId   INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_NavigationMaster PRIMARY KEY,
    uniqueId       UNIQUEIDENTIFIER NOT NULL
        CONSTRAINT DF_NavigationMaster_uniqueId DEFAULT NEWID()
        CONSTRAINT UQ_NavigationMaster_uniqueId UNIQUE,
    subMenuName    NVARCHAR(100) NOT NULL,
    url            NVARCHAR(100) NOT NULL CONSTRAINT UQ_NavigationMaster_url UNIQUE,
    isActive       BIT NOT NULL CONSTRAINT DF_NavigationMaster_isActive DEFAULT 1,
    createdBy      VARCHAR(50) NOT NULL, -- UserMaster.userName
    createdOn      DATETIME2(0) NOT NULL CONSTRAINT DF_NavigationMaster_createdOn DEFAULT SYSUTCDATETIME(),
    lastModifiedBy VARCHAR(50) NULL,     -- UserMaster.userName
    lastModifiedOn DATETIME2(0) NULL
);
