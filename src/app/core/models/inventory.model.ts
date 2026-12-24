export type IngredientCategory = 'Produce' | 'Meat & Poultry' | 'Dairy & Eggs' | 'Bakery' | 'Beverages' | 'Dry Goods & Spices' | 'Oils & Sauces';

export interface Ingredient {
  id: string;
  name: string;
  category: IngredientCategory;
  unit: string; // e.g. "kg", "liter", "pcs", "pack"
  quantity: number;
  minThreshold: number;
  costPerUnit: number;
  supplierId: string;
  supplierName: string;
  lastRestocked: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  categoriesSupplied: string[];
  status: 'Active' | 'Inactive';
}

export interface StockLog {
  id: string;
  ingredientId: string;
  ingredientName: string;
  changeType: 'IN' | 'OUT' | 'ADJUSTMENT';
  quantity: number;
  reason: string;
  timestamp: string;
  user: string;
}
