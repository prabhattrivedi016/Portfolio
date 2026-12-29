-- Types shown on the Contacts page. Safe to run again: existing types are skipped.
INSERT INTO dbo.PickListMaster (name, value)
SELECT 'contactType', t.value
FROM (VALUES (1, 'GitHub'), (2, 'LinkedIn'), (3, 'Email'),
             (4, 'Contact Number'), (5, 'WhatsApp'), (6, 'Website')) t (sortOrder, value)
WHERE NOT EXISTS (SELECT 1 FROM dbo.PickListMaster p
                  WHERE p.name = 'contactType' AND p.value = t.value)
ORDER BY t.sortOrder;
