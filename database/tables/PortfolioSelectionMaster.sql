-- The design each user chose for the portfolio; one row per user.
CREATE TABLE dbo.PortfolioSelectionMaster
(
    portfolioSelectionId INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_PortfolioSelectionMaster PRIMARY KEY,
    uniqueId             UNIQUEIDENTIFIER NOT NULL
        CONSTRAINT DF_PortfolioSelectionMaster_uniqueId DEFAULT NEWID()
        CONSTRAINT UQ_PortfolioSelectionMaster_uniqueId UNIQUE,
    userId               INT NOT NULL
        CONSTRAINT FK_PortfolioSelectionMaster_UserMaster REFERENCES dbo.UserMaster (userId)
        CONSTRAINT UQ_PortfolioSelectionMaster_userId UNIQUE,
    portfolioDesignId    INT NOT NULL
        CONSTRAINT FK_PortfolioSelectionMaster_PortfolioDesignMaster REFERENCES dbo.PortfolioDesignMaster (portfolioDesignId),
    createdBy            VARCHAR(50) NOT NULL, -- UserMaster.userName
    createdOn            DATETIME2(0) NOT NULL CONSTRAINT DF_PortfolioSelectionMaster_createdOn DEFAULT SYSUTCDATETIME(),
    lastModifiedBy       VARCHAR(50) NULL,     -- UserMaster.userName
    lastModifiedOn       DATETIME2(0) NULL
);
