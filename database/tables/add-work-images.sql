-- Up to 5 pictures of each project, as a JSON list: [{"id":"...","data":"data:image/jpeg;base64,..."}]
IF COL_LENGTH('dbo.WorkMaster', 'images') IS NULL
    ALTER TABLE dbo.WorkMaster
        ADD images VARCHAR(MAX) NOT NULL CONSTRAINT DF_WorkMaster_images DEFAULT '[]';
