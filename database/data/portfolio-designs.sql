-- The 40 portfolio designs. The codes match src/config/portfolio.ts. Safe to run again.
INSERT INTO dbo.PortfolioDesignMaster (designCode, designName, designType, sequence, createdBy)
SELECT v.designCode, v.designName, v.designType, v.sequence, 'admin'
FROM (VALUES
    ('showcase', N'Showcase', 'Animated', 1),
    ('orbit', N'Orbit', 'Animated', 2),
    ('cube', N'Cube', 'Animated', 3),
    ('coast', N'Coast', 'Animated', 4),
    ('network', N'Network', 'Animated', 5),
    ('spotlight', N'Spotlight', 'Animated', 6),
    ('city', N'City lights', 'Animated', 7),
    ('isometric', N'Isometric', 'Animated', 8),
    ('liquid', N'Liquid', 'Animated', 9),
    ('kinetic', N'Kinetic type', 'Animated', 10),
    ('glass', N'Glass', 'Animated', 11),
    ('arcade', N'Arcade', 'Animated', 12),
    ('papercut', N'Papercut', 'Animated', 13),
    ('machine', N'Machine', 'Animated', 14),
    ('neon', N'Neon sign', 'Animated', 15),
    ('circuit', N'Circuit', 'Animated', 16),
    ('launch', N'Launch', 'Animated', 17),
    ('deepsea', N'Deep sea', 'Animated', 18),
    ('flip', N'Flip board', 'Animated', 19),
    ('spring', N'Spring', 'Animated', 20),
    ('blueprint', N'Blueprint', 'Classic', 21),
    ('terminal', N'Terminal', 'Classic', 22),
    ('navy', N'Navy studio', 'Classic', 23),
    ('newspaper', N'Newspaper', 'Classic', 24),
    ('metro', N'Metro map', 'Classic', 25),
    ('bento', N'Bento', 'Classic', 26),
    ('swiss', N'Swiss poster', 'Classic', 27),
    ('resume', N'Resume', 'Classic', 28),
    ('kanban', N'Kanban board', 'Classic', 29),
    ('editor', N'Code editor', 'Classic', 30),
    ('comic', N'Comic', 'Classic', 31),
    ('night', N'Night sky', 'Classic', 32),
    ('tickets', N'Boarding passes', 'Classic', 33),
    ('chat', N'Chat', 'Classic', 34),
    ('deck', N'Deck', 'Classic', 35),
    ('desktop', N'Retro desktop', 'Classic', 36),
    ('notebook', N'Notebook', 'Classic', 37),
    ('album', N'Album', 'Classic', 38),
    ('brutal', N'Big type', 'Classic', 39),
    ('elements', N'Elements', 'Classic', 40)
) AS v (designCode, designName, designType, sequence)
WHERE NOT EXISTS (SELECT 1 FROM dbo.PortfolioDesignMaster d WHERE d.designCode = v.designCode);

-- Menu item for the page, after the other items of each user who has a menu
INSERT INTO dbo.NavigationMaster (subMenuName, url, sequence, userId, createdBy)
SELECT N'Portfolio Design', N'/loginPortfolioDesign', MAX(n.sequence) + 1, n.userId, 'admin'
FROM dbo.NavigationMaster n
GROUP BY n.userId
HAVING SUM(CASE WHEN n.url = N'/loginPortfolioDesign' THEN 1 ELSE 0 END) = 0;
