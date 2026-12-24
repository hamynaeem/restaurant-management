export type TableStatus = 'Available' | 'Occupied' | 'Reserved' | 'Maintenance';

export type TableSection = 'Main Hall' | 'Outdoor Patio' | 'VIP Lounge' | 'Terrace';

export interface RestaurantTable {
  id: string;
  tableNumber: string; // e.g. "T-01"
  capacity: number; // e.g. 2, 4, 6, 8
  section: TableSection;
  status: TableStatus;
  currentOrderId?: string;
  assignedWaiter?: string;
  shape: 'square' | 'circle' | 'rectangle';
  floorX?: number; // for visual map positioning
  floorY?: number;
}
