-- Groups shown on the Skills page. Safe to run again: existing groups are skipped.
INSERT INTO dbo.PickListMaster (name, value)
SELECT 'skillGroup', g.value
FROM (VALUES (1, 'Frontend'), (2, 'Backend'), (3, 'Database'), (4, 'Tools')) g (sortOrder, value)
WHERE NOT EXISTS (SELECT 1 FROM dbo.PickListMaster p
                  WHERE p.name = 'skillGroup' AND p.value = g.value)
ORDER BY g.sortOrder;
