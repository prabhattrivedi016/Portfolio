-- All active designs; isSelected marks the one this user chose.
CREATE OR ALTER PROCEDURE dbo.usp_GetPortfolioDesign
    @UserId INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT d.portfolioDesignId, d.uniqueId, d.designCode, d.designName, d.designType, d.sequence,
           CAST(CASE WHEN s.userId IS NULL THEN 0 ELSE 1 END AS BIT) AS isSelected
    FROM dbo.PortfolioDesignMaster d
    LEFT JOIN dbo.PortfolioSelectionMaster s
        ON s.portfolioDesignId = d.portfolioDesignId AND s.userId = @UserId
    WHERE d.isActive = 1
    ORDER BY d.sequence;
END;
