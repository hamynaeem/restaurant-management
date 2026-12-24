export interface DailySalesSummary {
  date: string;
  totalSales: number;
  orderCount: number;
  avgOrderValue: number;
  dineInSales: number;
  takeawaySales: number;
  deliverySales: number;
}

export interface CategorySalesSummary {
  categoryName: string;
  itemsSold: number;
  totalRevenue: number;
  percentage: number;
}

export interface TopProductSummary {
  id: string;
  name: string;
  category: string;
  unitsSold: number;
  revenue: number;
}
