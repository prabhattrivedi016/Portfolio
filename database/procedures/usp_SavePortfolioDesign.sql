-- Saves the design this user chose for the portfolio.
CREATE OR ALTER PROCEDURE dbo.usp_SavePortfolioDesign
    @PortfolioDesignId INT,
    @UserId INT,
    @UserName VARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON; -- undo everything if one step fails

    IF NOT EXISTS (SELECT 1 FROM dbo.PortfolioDesignMaster
                   WHERE portfolioDesignId = @PortfolioDesignId AND isActive = 1)
    BEGIN
        SELECT 0 AS Success, 'Design not found' AS Message;
        RETURN;
    END;

    BEGIN TRANSACTION;

    UPDATE dbo.PortfolioSelectionMaster WITH (UPDLOCK, SERIALIZABLE)
    SET portfolioDesignId = @PortfolioDesignId,
        lastModifiedBy = @UserName,
        lastModifiedOn = SYSUTCDATETIME()
    WHERE userId = @UserId;

    IF @@ROWCOUNT = 0
        INSERT INTO dbo.PortfolioSelectionMaster (userId, portfolioDesignId, createdBy)
        VALUES (@UserId, @PortfolioDesignId, @UserName);

    COMMIT;

    SELECT 1 AS Success, 'Portfolio design changed' AS Message;
END;
