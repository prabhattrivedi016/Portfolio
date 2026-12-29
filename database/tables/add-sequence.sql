-- Adds the display order to the tables that have a page. Existing rows keep their
-- current order; "Navigation Pane" stays first in the sidebar.
ALTER TABLE dbo.NavigationMaster ADD sequence INT NOT NULL CONSTRAINT DF_NavigationMaster_sequence DEFAULT 0;
ALTER TABLE dbo.SkillMaster      ADD sequence INT NOT NULL CONSTRAINT DF_SkillMaster_sequence DEFAULT 0;
ALTER TABLE dbo.ContactMaster    ADD sequence INT NOT NULL CONSTRAINT DF_ContactMaster_sequence DEFAULT 0;
ALTER TABLE dbo.EducationMaster  ADD sequence INT NOT NULL CONSTRAINT DF_EducationMaster_sequence DEFAULT 0;

-- EXEC, because a new column can't be used in the batch that adds it.
EXEC ('
WITH o AS (SELECT sequence, ROW_NUMBER() OVER (ORDER BY CASE WHEN subMenuName = ''Navigation Pane'' THEN 0 ELSE 1 END, navigationId) AS position FROM dbo.NavigationMaster)
UPDATE o SET sequence = position;
WITH o AS (SELECT sequence, ROW_NUMBER() OVER (ORDER BY skillId) AS position FROM dbo.SkillMaster)
UPDATE o SET sequence = position;
WITH o AS (SELECT sequence, ROW_NUMBER() OVER (ORDER BY contactId) AS position FROM dbo.ContactMaster)
UPDATE o SET sequence = position;
WITH o AS (SELECT sequence, ROW_NUMBER() OVER (ORDER BY educationId) AS position FROM dbo.EducationMaster)
UPDATE o SET sequence = position;
');
