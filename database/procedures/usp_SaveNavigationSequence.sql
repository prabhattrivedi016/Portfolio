-- Saves the order set by drag and drop. @NavigationIds: every sub-menu of the user in the
-- new order, as a JSON list such as [3,1,2]. "Modified by" stays as it is, the same as
-- for rows that move when another row is saved.
CREATE OR ALTER PROCEDURE dbo.usp_SaveNavigationSequence
    @NavigationIds NVARCHAR(MAX),
    @UserId INT -- owner of the rows; other users can't change them
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON; -- undo everything if one step fails

    DECLARE @Order TABLE (navigationId INT PRIMARY KEY, position INT NOT NULL);
    INSERT INTO @Order (navigationId, position)
    SELECT CONVERT(INT, value), CONVERT(INT, [key]) + 1 FROM OPENJSON(@NavigationIds);

    BEGIN TRANSACTION;

    -- The list must hold exactly the rows the user has now
    IF EXISTS (SELECT 1
               FROM (SELECT navigationId FROM dbo.NavigationMaster WITH (UPDLOCK, HOLDLOCK)
                     WHERE userId = @UserId) n
               FULL JOIN @Order o ON o.navigationId = n.navigationId
               WHERE n.navigationId IS NULL OR o.navigationId IS NULL)
    BEGIN
        COMMIT;
        SELECT 0 AS Success, 'The list has changed. Refresh the page and try again.' AS Message;
        RETURN;
    END;

    UPDATE n
    SET sequence = o.position
    FROM dbo.NavigationMaster n
    JOIN @Order o ON o.navigationId = n.navigationId
    WHERE n.userId = @UserId AND n.sequence <> o.position;

    COMMIT;

    SELECT 1 AS Success, 'Sequence saved' AS Message;

    EXEC dbo.usp_GetNavigation @UserId;
END;
