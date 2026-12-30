-- Who added and last changed each user, shown on the User Master page.
-- Empty for users that were there before.
IF COL_LENGTH('dbo.UserMaster', 'createdBy') IS NULL
    ALTER TABLE dbo.UserMaster ADD
        createdBy      VARCHAR(50) NULL,  -- UserMaster.userName
        createdOn      DATETIME2(0) NULL CONSTRAINT DF_UserMaster_createdOn DEFAULT SYSUTCDATETIME(),
        lastModifiedBy VARCHAR(50) NULL,  -- UserMaster.userName
        lastModifiedOn DATETIME2(0) NULL;
