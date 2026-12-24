export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  itemCount?: number;
  status: 'Active' | 'Inactive';
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName?: string;
  price: number;
  costPrice: number;
  imageUrl: string;
  isAvailable: boolean;
  isVegetarian: boolean;
  isSpicy: boolean;
  isPopular?: boolean;
  prepTimeMinutes: number; // e.g. 15 mins
  calories?: number;
  discountPercent?: number; // e.g. 10 for 10% off
  rating: number;
  createdAt: string;
}
