export type UserRole = 'admin' | 'staff';

export interface User {
  userId: string;
  displayName: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
}

export type UnitOfMeasurement = 
  | 'pcs'    // Pieces
  | 'box'    // Box
  | 'kg'     // Kilograms
  | 'ltr'    // Litres
  | 'mtr'    // Metres
  | 'pkt'    // Packets
  | 'roll'   // Rolls
  | 'set';   // Sets

export interface Category {
  categoryId: string;
  name: string;
  description?: string;
  active: boolean;
  createdAt: string;
}

export interface InventoryItem {
  itemId: string;
  sku: string; // Unique Item Code
  name: string;
  categoryId: string;
  categoryName: string;
  unit: UnitOfMeasurement;
  description: string;
  purchasePrice: number; // in INR (₹)
  sellingPrice?: number; // in INR (₹)
  minimumStock: number;  // Threshold for low stock alert
  currentStock: number;  // Atomic cached calculation
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  supplierId: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type MovementType = 
  | 'opening'
  | 'stock_in'
  | 'stock_out'
  | 'adjustment_in'
  | 'adjustment_out'
  | 'reversal';

export type StockOutReason = 
  | 'Sale'
  | 'Internal Issue'
  | 'Production Consumption'
  | 'Damage / Wastage'
  | 'Other';

export interface StockMovement {
  movementId: string;
  referenceNumber: string; // e.g., IN-20261102-001 or OUT-20261102-001
  itemId: string;
  itemName: string;
  itemSku: string;
  movementType: MovementType;
  quantity: number; // Always positive number in ledger entry
  unitCost?: number; // Cost per unit in INR
  totalCost?: number;
  reason: string;
  supplierId?: string;
  supplierName?: string;
  transactionDate: string; // YYYY-MM-DD
  notes?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string; // ISO string
}

export type StockStatus = 'healthy' | 'low_stock' | 'out_of_stock';

export interface InventoryMetrics {
  totalActiveItems: number;
  totalUnitsInStock: number;
  lowStockItemsCount: number;
  outOfStockItemsCount: number;
  totalInventoryValuation: number; // in INR
  recentStockInCount: number;
  recentStockOutCount: number;
}
