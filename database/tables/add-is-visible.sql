-- isVisible: 1 shows the sub-menu's heading and content on the portfolio, 0 hides them.
-- The admin sidebar doesn't use it.
ALTER TABLE dbo.NavigationMaster
    ADD isVisible BIT NOT NULL CONSTRAINT DF_NavigationMaster_isVisible DEFAULT 1;

-- Sections hidden until now stay hidden (EXEC: the column is new in this batch)
EXEC ('UPDATE dbo.NavigationMaster SET isVisible = isActive;');
