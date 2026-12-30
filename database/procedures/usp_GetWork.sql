-- Rows of one user. @WorkId = 0: all of them. @WorkId > 0: only that row.
CREATE OR ALTER PROCEDURE dbo.usp_GetWork
    @UserId INT,
    @WorkId INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT workId, uniqueId, projectName, role, technologies, liveUrl, codeUrl,
           description, isActive, sequence, createdBy, createdOn, lastModifiedBy, lastModifiedOn,
           -- Ids of the pictures, in order; usp_GetWorkImage returns a picture
           (SELECT STRING_AGG(JSON_VALUE(value, '$.id'), ',') WITHIN GROUP (ORDER BY CONVERT(INT, [key]))
            FROM OPENJSON(images)) AS imageIds
    FROM dbo.WorkMaster
    WHERE userId = @UserId AND (@WorkId = 0 OR workId = @WorkId)
    ORDER BY sequence;
END;
