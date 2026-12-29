-- Gives every row of the older tables a unique id. Existing rows get one too.
ALTER TABLE dbo.UserMaster ADD uniqueId UNIQUEIDENTIFIER NOT NULL
    CONSTRAINT DF_UserMaster_uniqueId DEFAULT NEWID()
    CONSTRAINT UQ_UserMaster_uniqueId UNIQUE;

ALTER TABLE dbo.NavbarListMaster ADD uniqueId UNIQUEIDENTIFIER NOT NULL
    CONSTRAINT DF_NavbarListMaster_uniqueId DEFAULT NEWID()
    CONSTRAINT UQ_NavbarListMaster_uniqueId UNIQUE;

ALTER TABLE dbo.PickListMaster ADD uniqueId UNIQUEIDENTIFIER NOT NULL
    CONSTRAINT DF_PickListMaster_uniqueId DEFAULT NEWID()
    CONSTRAINT UQ_PickListMaster_uniqueId UNIQUE;

-- loginHistory already has the column; this stops duplicates.
ALTER TABLE dbo.loginHistory
    ADD CONSTRAINT UQ_loginHistory_uniqueId UNIQUE (uniqueId);
