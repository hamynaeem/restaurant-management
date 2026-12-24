export interface RestaurantSettings {
  name: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  currencySymbol: string;
  currencyCode: string;
  taxRatePercent: number; // e.g. 8.5
  serviceChargePercent: number; // e.g. 5
  discountMaxPercent: number;
  receiptHeader: string;
  receiptFooter: string;
  orderPrefix: string;
  theme: 'light' | 'dark';
  enableSoundAlerts: boolean;
  lowStockAlertThreshold: number;
}
