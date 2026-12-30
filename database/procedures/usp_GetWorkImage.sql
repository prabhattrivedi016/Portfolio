-- One picture of a project.
CREATE OR ALTER PROCEDURE dbo.usp_GetWorkImage
    @UserId INT,
    @WorkId INT,
    @ImageId VARCHAR(12)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT i.data
    FROM dbo.WorkMaster w
    CROSS APPLY OPENJSON(w.images) WITH (id VARCHAR(12), data VARCHAR(MAX)) i
    WHERE w.userId = @UserId AND w.workId = @WorkId AND i.id = @ImageId;
END;
