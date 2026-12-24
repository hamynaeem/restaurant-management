export type CustomerTier = 'Regular' | 'Bronze' | 'Silver' | 'Gold' | 'VIP';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  tier: CustomerTier;
  loyaltyPoints: number;
  totalOrders: number;
  totalSpent: number;
  lastVisit?: string;
  notes?: string;
  createdAt: string;
}
