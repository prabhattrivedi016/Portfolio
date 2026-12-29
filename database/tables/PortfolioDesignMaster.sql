-- Designs offered on the Portfolio Design page; the same list for every user.
CREATE TABLE dbo.PortfolioDesignMaster
(
    portfolioDesignId INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_PortfolioDesignMaster PRIMARY KEY,
    uniqueId          UNIQUEIDENTIFIER NOT NULL
        CONSTRAINT DF_PortfolioDesignMaster_uniqueId DEFAULT NEWID()
        CONSTRAINT UQ_PortfolioDesignMaster_uniqueId UNIQUE,
    designCode        VARCHAR(30) NOT NULL CONSTRAINT UQ_PortfolioDesignMaster_designCode UNIQUE, -- key in src/config/portfolio.ts
    designName        NVARCHAR(50) NOT NULL,
    designType        VARCHAR(20) NOT NULL, -- Animated or Classic
    isActive          BIT NOT NULL CONSTRAINT DF_PortfolioDesignMaster_isActive DEFAULT 1,
    sequence          INT NOT NULL,         -- position on the page, from 1
    createdBy         VARCHAR(50) NOT NULL, -- UserMaster.userName
    createdOn         DATETIME2(0) NOT NULL CONSTRAINT DF_PortfolioDesignMaster_createdOn DEFAULT SYSUTCDATETIME(),
    lastModifiedBy    VARCHAR(50) NULL,     -- UserMaster.userName
    lastModifiedOn    DATETIME2(0) NULL
);
