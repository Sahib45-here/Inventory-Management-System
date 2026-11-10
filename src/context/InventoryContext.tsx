import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { 
  InventoryItem, 
  Category, 
  Supplier, 
  StockMovement, 
  User, 
  UserRole,
  MovementType,
  StockOutReason,
  StockStatus,
  InventoryMetrics,
  UnitOfMeasurement
} from '../types/inventory';
import { 
  INITIAL_ITEMS, 
  INITIAL_CATEGORIES, 
  INITIAL_SUPPLIERS, 
  INITIAL_MOVEMENTS, 
  INITIAL_USERS 
} from '../data/initialDemoData';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
}

interface AddItemParams {
  sku: string;
  name: string;
  categoryId: string;
  unit: UnitOfMeasurement;
  description: string;
  purchasePrice: number;
  sellingPrice?: number;
  minimumStock: number;
  openingStock?: number; // Explicit opening balance if any
}

interface UpdateItemParams {
  itemId: string;
  name: string;
  categoryId: string;
  unit: UnitOfMeasurement;
  description: string;
  purchasePrice: number;
  sellingPrice?: number;
  minimumStock: number;
  active: boolean;
}

interface StockInParams {
  itemId: string;
  quantity: number;
  supplierId?: string;
  referenceNumber: string;
  unitCost?: number;
  transactionDate: string;
  notes?: string;
}

interface StockOutParams {
  itemId: string;
  quantity: number;
  reason: StockOutReason;
  referenceNumber: string;
  transactionDate: string;
  notes?: string;
}

interface InventoryContextType {
  // State
  items: InventoryItem[];
  categories: Category[];
  suppliers: Supplier[];
  movements: StockMovement[];
  users: User[];
  currentUser: User;
  metrics: InventoryMetrics;
  toasts: ToastMessage[];
  
  // User & Role
  setCurrentUser: (user: User) => void;
  switchRole: (role: UserRole) => void;
  updateUserRole: (userId: string, newRole: UserRole) => boolean;
  toggleUserActive: (userId: string) => boolean;

  // Item Operations
  addItem: (params: AddItemParams) => { success: boolean; error?: string };
  updateItem: (params: UpdateItemParams) => { success: boolean; error?: string };
  toggleItemActive: (itemId: string) => { success: boolean; error?: string };
  getItemById: (itemId: string) => InventoryItem | undefined;
  checkSkuExists: (sku: string, excludeItemId?: string) => boolean;
  getItemStockStatus: (item: InventoryItem) => StockStatus;

  // Supplier Operations
  addSupplier: (supplier: Omit<Supplier, 'supplierId' | 'createdAt' | 'updatedAt'>) => { success: boolean; error?: string };
  updateSupplier: (supplier: Supplier) => { success: boolean; error?: string };
  toggleSupplierActive: (supplierId: string) => { success: boolean; error?: string };
  getSupplierById: (supplierId: string) => Supplier | undefined;

  // Transaction Ledger Operations
  recordStockIn: (params: StockInParams) => { success: boolean; error?: string };
  recordStockOut: (params: StockOutParams) => { success: boolean; error?: string };
  getMovementsByItem: (itemId: string) => StockMovement[];
  getMovementsBySupplier: (supplierId: string) => StockMovement[];

  // Backup & Recovery & Demo
  resetToDemoData: () => void;
  exportDatabaseJSON: () => string;
  importDatabaseJSON: (jsonStr: string) => { success: boolean; error?: string };
  
  // Feedback
  addToast: (type: ToastMessage['type'], title: string, message: string) => void;
  removeToast: (id: string) => void;
}

const STORAGE_KEYS = {
  ITEMS: 'sims_inventory_items_v1',
  CATEGORIES: 'sims_inventory_categories_v1',
  SUPPLIERS: 'sims_inventory_suppliers_v1',
  MOVEMENTS: 'sims_inventory_movements_v1',
  USERS: 'sims_inventory_users_v1',
  CURRENT_USER_ID: 'sims_inventory_current_user_id_v1',
};

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load initial states from localStorage or defaults
  const [items, setItems] = useState<InventoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ITEMS);
      return saved ? JSON.parse(saved) : INITIAL_ITEMS;
    } catch {
      return INITIAL_ITEMS;
    }
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
    } catch {
      return INITIAL_CATEGORIES;
    }
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SUPPLIERS);
      return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
    } catch {
      return INITIAL_SUPPLIERS;
    }
  });

  const [movements, setMovements] = useState<StockMovement[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MOVEMENTS);
      return saved ? JSON.parse(saved) : INITIAL_MOVEMENTS;
    } catch {
      return INITIAL_MOVEMENTS;
    }
  });

  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USERS);
      return saved ? JSON.parse(saved) : INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
    }
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    try {
      const savedId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
      const found = INITIAL_USERS.find(u => u.userId === savedId);
      return found || INITIAL_USERS[0];
    } catch {
      return INITIAL_USERS[0];
    }
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Synchronize state changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save items to storage', e);
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch (e) {
      console.error('Failed to save categories', e);
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(suppliers));
    } catch (e) {
      console.error('Failed to save suppliers', e);
    }
  }, [suppliers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MOVEMENTS, JSON.stringify(movements));
    } catch (e) {
      console.error('Failed to save movements', e);
    }
  }, [movements]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch (e) {
      console.error('Failed to save users', e);
    }
  }, [users]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, currentUser.userId);
    } catch (e) {
      console.error('Failed to save current user', e);
    }
  }, [currentUser]);

  // Toast Helpers
  const addToast = (type: ToastMessage['type'], title: string, message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Stock status determination
  const getItemStockStatus = (item: InventoryItem): StockStatus => {
    if (item.currentStock <= 0) return 'out_of_stock';
    if (item.currentStock <= item.minimumStock) return 'low_stock';
    return 'healthy';
  };

  // Metrics computation (source of truth)
  const metrics: InventoryMetrics = useMemo(() => {
    const activeItems = items.filter(i => i.active);
    let totalUnits = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    let totalValuation = 0;

    for (const item of activeItems) {
      totalUnits += item.currentStock;
      totalValuation += item.currentStock * item.purchasePrice;
      const status = getItemStockStatus(item);
      if (status === 'out_of_stock') {
        outOfStockCount++;
      } else if (status === 'low_stock') {
        lowStockCount++;
      }
    }

    const recentStockInCount = movements.filter(m => m.movementType === 'stock_in' || m.movementType === 'opening').length;
    const recentStockOutCount = movements.filter(m => m.movementType === 'stock_out').length;

    return {
      totalActiveItems: activeItems.length,
      totalUnitsInStock: totalUnits,
      lowStockItemsCount: lowStockCount,
      outOfStockItemsCount: outOfStockCount,
      totalInventoryValuation: totalValuation,
      recentStockInCount,
      recentStockOutCount,
    };
  }, [items, movements]);

  // SKU Uniqueness check
  const checkSkuExists = (sku: string, excludeItemId?: string): boolean => {
    const normalized = sku.trim().toUpperCase();
    return items.some(
      item => item.sku.trim().toUpperCase() === normalized && item.itemId !== excludeItemId
    );
  };

  const getItemById = (itemId: string) => items.find(i => i.itemId === itemId);
  const getSupplierById = (supplierId: string) => suppliers.find(s => s.supplierId === supplierId);

  // Switch Role / User
  const switchRole = (newRole: UserRole) => {
    const matchedUser = users.find(u => u.role === newRole && u.active);
    if (matchedUser) {
      setCurrentUser(matchedUser);
      addToast('info', 'Active Role Switched', `Switched active session to: ${matchedUser.displayName} (${newRole.toUpperCase()})`);
    } else {
      // Fallback create simulated profile
      const tempUser: User = {
        userId: `usr-${newRole}-temp`,
        displayName: newRole === 'admin' ? 'Administrator' : 'Warehouse Staff',
        email: `${newRole}@punjabprecision.demo`,
        role: newRole,
        active: true,
        createdAt: new Date().toISOString(),
      };
      setCurrentUser(tempUser);
      addToast('info', 'Role Switched', `Switched active role to: ${newRole.toUpperCase()}`);
    }
  };

  const updateUserRole = (userId: string, newRole: UserRole): boolean => {
    if (currentUser.role !== 'admin') {
      addToast('error', 'Access Denied', 'Only Administrators can change user roles.');
      return false;
    }
    setUsers(prev => prev.map(u => u.userId === userId ? { ...u, role: newRole } : u));
    if (currentUser.userId === userId) {
      setCurrentUser(prev => ({ ...prev, role: newRole }));
    }
    addToast('success', 'User Updated', `Assigned ${newRole.toUpperCase()} role.`);
    return true;
  };

  const toggleUserActive = (userId: string): boolean => {
    if (currentUser.role !== 'admin') {
      addToast('error', 'Access Denied', 'Only Administrators can activate/deactivate users.');
      return false;
    }
    if (userId === currentUser.userId) {
      addToast('error', 'Operation Blocked', 'You cannot deactivate your own current active session.');
      return false;
    }
    setUsers(prev => prev.map(u => u.userId === userId ? { ...u, active: !u.active } : u));
    addToast('success', 'Status Changed', 'User account status toggled.');
    return true;
  };

  // Add Item with optional explicit Opening Stock
  const addItem = (params: AddItemParams): { success: boolean; error?: string } => {
    const trimmedSku = params.sku.trim().toUpperCase();
    if (!trimmedSku) {
      return { success: false, error: 'SKU / Item Code is required.' };
    }
    if (checkSkuExists(trimmedSku)) {
      return { success: false, error: `SKU '${trimmedSku}' already exists. SKU must be unique across all inventory.` };
    }
    if (!params.name.trim()) {
      return { success: false, error: 'Item Name is required.' };
    }
    if (params.purchasePrice < 0) {
      return { success: false, error: 'Purchase price cannot be negative.' };
    }
    if (params.minimumStock < 0) {
      return { success: false, error: 'Minimum stock level cannot be negative.' };
    }

    const category = categories.find(c => c.categoryId === params.categoryId);
    const categoryName = category ? category.name : 'General Supplies';
    const newItemId = `item-${Date.now()}`;
    const timestamp = new Date().toISOString();
    const openingQty = params.openingStock && params.openingStock > 0 ? Number(params.openingStock) : 0;

    const newItem: InventoryItem = {
      itemId: newItemId,
      sku: trimmedSku,
      name: params.name.trim(),
      categoryId: params.categoryId,
      categoryName,
      unit: params.unit,
      description: params.description.trim(),
      purchasePrice: Number(params.purchasePrice),
      sellingPrice: params.sellingPrice ? Number(params.sellingPrice) : undefined,
      minimumStock: Number(params.minimumStock),
      currentStock: openingQty, // Derived atomically from opening balance
      active: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    // If opening stock was specified, record explicit opening balance ledger entry
    let newMovement: StockMovement | null = null;
    if (openingQty > 0) {
      const refNum = `OPN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`;
      newMovement = {
        movementId: `mov-${Date.now()}`,
        referenceNumber: refNum,
        itemId: newItemId,
        itemName: newItem.name,
        itemSku: newItem.sku,
        movementType: 'opening',
        quantity: openingQty,
        unitCost: newItem.purchasePrice,
        totalCost: openingQty * newItem.purchasePrice,
        reason: 'Initial Opening Stock Entry',
        transactionDate: new Date().toISOString().slice(0, 10),
        notes: `Opening inventory recorded on item creation: ${openingQty} ${newItem.unit}`,
        createdBy: currentUser.userId,
        createdByName: currentUser.displayName,
        createdAt: timestamp,
      };
    }

    setItems(prev => [newItem, ...prev]);
    if (newMovement) {
      setMovements(prev => [newMovement!, ...prev]);
    }

    addToast('success', 'Item Created', `${newItem.name} (${newItem.sku}) created successfully.`);
    return { success: true };
  };

  // Update Item (Cannot overwrite current stock)
  const updateItem = (params: UpdateItemParams): { success: boolean; error?: string } => {
    const existing = items.find(i => i.itemId === params.itemId);
    if (!existing) {
      return { success: false, error: 'Item not found.' };
    }
    if (!params.name.trim()) {
      return { success: false, error: 'Item Name is required.' };
    }
    if (params.purchasePrice < 0) {
      return { success: false, error: 'Purchase price cannot be negative.' };
    }
    if (params.minimumStock < 0) {
      return { success: false, error: 'Minimum stock level cannot be negative.' };
    }

    const category = categories.find(c => c.categoryId === params.categoryId);
    const categoryName = category ? category.name : existing.categoryName;
    const timestamp = new Date().toISOString();

    setItems(prev => prev.map(item => {
      if (item.itemId === params.itemId) {
        return {
          ...item,
          name: params.name.trim(),
          categoryId: params.categoryId,
          categoryName,
          unit: params.unit,
          description: params.description.trim(),
          purchasePrice: Number(params.purchasePrice),
          sellingPrice: params.sellingPrice ? Number(params.sellingPrice) : undefined,
          minimumStock: Number(params.minimumStock),
          active: params.active,
          updatedAt: timestamp,
          // Stock balance is strictly preserved and untouched!
        };
      }
      return item;
    }));

    addToast('success', 'Item Updated', `${params.name} details saved.`);
    return { success: true };
  };

  // Toggle item active state (Soft deactivation protects audit trail)
  const toggleItemActive = (itemId: string): { success: boolean; error?: string } => {
    const existing = items.find(i => i.itemId === itemId);
    if (!existing) return { success: false, error: 'Item not found' };

    setItems(prev => prev.map(item => {
      if (item.itemId === itemId) {
        return { ...item, active: !item.active, updatedAt: new Date().toISOString() };
      }
      return item;
    }));

    const statusStr = existing.active ? 'deactivated' : 'reactivated';
    addToast('info', 'Status Changed', `${existing.name} has been ${statusStr}.`);
    return { success: true };
  };

  // Suppliers
  const addSupplier = (supplierData: Omit<Supplier, 'supplierId' | 'createdAt' | 'updatedAt'>) => {
    if (!supplierData.name.trim()) {
      return { success: false, error: 'Supplier name is required.' };
    }
    const timestamp = new Date().toISOString();
    const newSupplier: Supplier = {
      ...supplierData,
      supplierId: `sup-${Date.now()}`,
      active: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    setSuppliers(prev => [newSupplier, ...prev]);
    addToast('success', 'Supplier Added', `${newSupplier.name} registered.`);
    return { success: true };
  };

  const updateSupplier = (supplierData: Supplier) => {
    if (!supplierData.name.trim()) {
      return { success: false, error: 'Supplier name is required.' };
    }
    setSuppliers(prev => prev.map(s => s.supplierId === supplierData.supplierId ? { ...supplierData, updatedAt: new Date().toISOString() } : s));
    addToast('success', 'Supplier Updated', `${supplierData.name} updated.`);
    return { success: true };
  };

  const toggleSupplierActive = (supplierId: string) => {
    const existing = suppliers.find(s => s.supplierId === supplierId);
    if (!existing) return { success: false, error: 'Supplier not found' };

    setSuppliers(prev => prev.map(s => s.supplierId === supplierId ? { ...s, active: !s.active, updatedAt: new Date().toISOString() } : s));
    const statusStr = existing.active ? 'deactivated' : 'reactivated';
    addToast('info', 'Supplier Status', `${existing.name} has been ${statusStr}.`);
    return { success: true };
  };

  // Stock In: Increases available stock atomically, creates immutable ledger movement
  const recordStockIn = (params: StockInParams): { success: boolean; error?: string } => {
    const item = items.find(i => i.itemId === params.itemId);
    if (!item) {
      return { success: false, error: 'Target inventory item not found.' };
    }
    const qty = Number(params.quantity);
    if (isNaN(qty) || qty <= 0) {
      return { success: false, error: 'Stock-in quantity must be a positive number greater than zero.' };
    }

    const supplier = params.supplierId ? suppliers.find(s => s.supplierId === params.supplierId) : undefined;
    const refNum = params.referenceNumber.trim() || `IN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const cost = params.unitCost !== undefined && params.unitCost >= 0 ? Number(params.unitCost) : item.purchasePrice;
    const timestamp = new Date().toISOString();

    const movement: StockMovement = {
      movementId: `mov-${Date.now()}`,
      referenceNumber: refNum,
      itemId: item.itemId,
      itemName: item.name,
      itemSku: item.sku,
      movementType: 'stock_in',
      quantity: qty,
      unitCost: cost,
      totalCost: qty * cost,
      reason: 'Purchase / Goods Received',
      supplierId: supplier?.supplierId,
      supplierName: supplier?.name,
      transactionDate: params.transactionDate || new Date().toISOString().slice(0, 10),
      notes: params.notes?.trim(),
      createdBy: currentUser.userId,
      createdByName: currentUser.displayName,
      createdAt: timestamp,
    };

    // Atomic update of cached stock
    setItems(prev => prev.map(i => {
      if (i.itemId === item.itemId) {
        return {
          ...i,
          currentStock: i.currentStock + qty,
          purchasePrice: cost > 0 ? cost : i.purchasePrice, // Keep latest unit cost
          updatedAt: timestamp,
        };
      }
      return i;
    }));

    setMovements(prev => [movement, ...prev]);

    addToast('success', 'Stock Received', `Added +${qty} ${item.unit} to ${item.name}. New Stock: ${item.currentStock + qty} ${item.unit}`);
    return { success: true };
  };

  // Stock Out: CRITICAL VALIDATION -> Reject if requested > available! Never allow negative stock.
  const recordStockOut = (params: StockOutParams): { success: boolean; error?: string } => {
    const item = items.find(i => i.itemId === params.itemId);
    if (!item) {
      return { success: false, error: 'Target inventory item not found.' };
    }
    const qty = Number(params.quantity);
    if (isNaN(qty) || qty <= 0) {
      return { success: false, error: 'Stock-out quantity must be a positive number greater than zero.' };
    }

    // NON-NEGOTIABLE VALIDATION: Check available stock
    if (qty > item.currentStock) {
      const err = `Transaction Rejected: Requested ${qty} ${item.unit}, but only ${item.currentStock} ${item.unit} available in stock. Negative stock is strictly disallowed.`;
      addToast('error', 'Insufficient Stock', err);
      return { success: false, error: err };
    }

    const refNum = params.referenceNumber.trim() || `OUT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const timestamp = new Date().toISOString();

    const movement: StockMovement = {
      movementId: `mov-${Date.now()}`,
      referenceNumber: refNum,
      itemId: item.itemId,
      itemName: item.name,
      itemSku: item.sku,
      movementType: 'stock_out',
      quantity: qty,
      unitCost: item.purchasePrice,
      totalCost: qty * item.purchasePrice,
      reason: params.reason,
      transactionDate: params.transactionDate || new Date().toISOString().slice(0, 10),
      notes: params.notes?.trim(),
      createdBy: currentUser.userId,
      createdByName: currentUser.displayName,
      createdAt: timestamp,
    };

    // Atomic update of cached stock
    const newStock = item.currentStock - qty;
    setItems(prev => prev.map(i => {
      if (i.itemId === item.itemId) {
        return {
          ...i,
          currentStock: newStock,
          updatedAt: timestamp,
        };
      }
      return i;
    }));

    setMovements(prev => [movement, ...prev]);

    // Check if new stock triggered alert
    if (newStock <= 0) {
      addToast('warning', 'Item Out of Stock', `Warning: ${item.name} is now completely OUT OF STOCK (0 ${item.unit} remaining).`);
    } else if (newStock <= item.minimumStock) {
      addToast('warning', 'Low Stock Threshold Reached', `Notice: ${item.name} stock (${newStock} ${item.unit}) is at or below minimum threshold (${item.minimumStock} ${item.unit}).`);
    } else {
      addToast('success', 'Stock Issued', `Issued ${qty} ${item.unit} from ${item.name}. Remaining: ${newStock} ${item.unit}`);
    }

    return { success: true };
  };

  const getMovementsByItem = (itemId: string) => movements.filter(m => m.itemId === itemId);
  const getMovementsBySupplier = (supplierId: string) => movements.filter(m => m.supplierId === supplierId);

  // Backup & Recovery & Reset
  const resetToDemoData = () => {
    setItems(INITIAL_ITEMS);
    setCategories(INITIAL_CATEGORIES);
    setSuppliers(INITIAL_SUPPLIERS);
    setMovements(INITIAL_MOVEMENTS);
    setUsers(INITIAL_USERS);
    setCurrentUser(INITIAL_USERS[0]);
    localStorage.clear();
    addToast('info', 'Demo Data Reset', 'Workspace has been restored to default Indian MSME sample records.');
  };

  const exportDatabaseJSON = (): string => {
    const payload = {
      application: 'Smart Inventory Management System (MSME)',
      version: '1.0',
      exportedAt: new Date().toISOString(),
      exportedBy: currentUser.displayName,
      data: {
        items,
        categories,
        suppliers,
        movements,
        users,
      }
    };
    return JSON.stringify(payload, null, 2);
  };

  const importDatabaseJSON = (jsonStr: string): { success: boolean; error?: string } => {
    if (currentUser.role !== 'admin') {
      return { success: false, error: 'Only Administrators are authorized to restore database backups.' };
    }
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed.data || !Array.isArray(parsed.data.items) || !Array.isArray(parsed.data.movements)) {
        return { success: false, error: 'Invalid backup format. Required items or movements data missing.' };
      }
      setItems(parsed.data.items);
      if (Array.isArray(parsed.data.categories)) setCategories(parsed.data.categories);
      if (Array.isArray(parsed.data.suppliers)) setSuppliers(parsed.data.suppliers);
      if (Array.isArray(parsed.data.movements)) setMovements(parsed.data.movements);
      if (Array.isArray(parsed.data.users)) setUsers(parsed.data.users);

      addToast('success', 'Backup Restored', `Restored ${parsed.data.items.length} items and ${parsed.data.movements.length} transactions successfully.`);
      return { success: true };
    } catch {
      return { success: false, error: 'Failed to parse JSON file. Ensure the file is not corrupted.' };
    }
  };

  return (
    <InventoryContext.Provider
      value={{
        items,
        categories,
        suppliers,
        movements,
        users,
        currentUser,
        metrics,
        toasts,
        setCurrentUser,
        switchRole,
        updateUserRole,
        toggleUserActive,
        addItem,
        updateItem,
        toggleItemActive,
        getItemById,
        checkSkuExists,
        getItemStockStatus,
        addSupplier,
        updateSupplier,
        toggleSupplierActive,
        getSupplierById,
        recordStockIn,
        recordStockOut,
        getMovementsByItem,
        getMovementsBySupplier,
        resetToDemoData,
        exportDatabaseJSON,
        importDatabaseJSON,
        addToast,
        removeToast,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};
