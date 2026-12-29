-- Profile photo as a small JPEG data URL; empty when there is no photo.
ALTER TABLE dbo.BasicDetailsMaster
    ADD photo VARCHAR(MAX) NOT NULL CONSTRAINT DF_BasicDetailsMaster_photo DEFAULT '';
