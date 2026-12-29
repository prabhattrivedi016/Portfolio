-- Returns the values of one list, for example 'gender' or 'skillGroup'.
CREATE OR ALTER PROCEDURE dbo.usp_GetPickList
    @Name VARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT pickListId, value
    FROM dbo.PickListMaster
    WHERE name = @Name
    ORDER BY pickListId;
END;
