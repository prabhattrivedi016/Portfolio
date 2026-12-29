export interface PortfolioDesign {
  id: number;
  /** Key in config/portfolio.ts */
  code: string;
  name: string;
  /** Animated or Classic */
  type: string;
  selected: boolean;
}

/** Row returned by dbo.usp_GetPortfolioDesign. */
export interface PortfolioDesignRow {
  portfolioDesignId: number;
  designCode: string;
  designName: string;
  designType: string;
  isSelected: boolean;
}
