import React, { useState } from 'react';
import { InventoryProvider, useInventory } from './context/InventoryContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar, ActiveTab } from './components/layout/Sidebar';
import { DashboardView } from './components/dashboard/DashboardView';
import { InventoryView } from './components/inventory/InventoryView';
import { StockMovementsView } from './components/transactions/StockMovementsView';
import { SuppliersView } from './components/suppliers/SuppliersView';
import { ReportsView } from './components/reports/ReportsView';
import { UserManagementView } from './components/users/UserManagementView';
import { BackupRecoveryView } from './components/backup/BackupRecoveryView';

import { AddItemModal } from './components/inventory/AddItemModal';
import { EditItemModal } from './components/inventory/EditItemModal';
import { ItemDetailModal } from './components/inventory/ItemDetailModal';
import { StockInModal } from './components/transactions/StockInModal';
import { StockOutModal } from './components/transactions/StockOutModal';
import { ToastContainer } from './components/common/ToastContainer';
import { InventoryItem, StockStatus } from './types/inventory';
import { ArrowDownLeft, ArrowUpRight, Package, ShieldCheck } from 'lucide-react';

const MainAppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  
  // Modal states
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isStockInOpen, setIsStockInOpen] = useState(false);
  const [stockInItemId, setStockInItemId] = useState<string | undefined>(undefined);
  const [isStockOutOpen, setIsStockOutOpen] = useState(false);
  const [stockOutItemId, setStockOutItemId] = useState<string | undefined>(undefined);
  const [itemToEdit, setItemToEdit] = useState<InventoryItem | null>(null);
  const [itemToView, setItemToView] = useState<InventoryItem | null>(null);
  const [inventoryInitialFilter, setInventoryInitialFilter] = useState<StockStatus | 'all'>('all');

  // Trigger Handlers
  const handleOpenStockIn = (preselectedId?: string) => {
    setStockInItemId(preselectedId);
    setIsStockInOpen(true);
  };

  const handleOpenStockOut = (preselectedId?: string) => {
    setStockOutItemId(preselectedId);
    setIsStockOutOpen(true);
  };

  const handleOpenEditItem = (item: InventoryItem) => {
    setItemToEdit(item);
  };

  const handleOpenItemDetails = (item: InventoryItem) => {
    setItemToView(item);
  };

  const handleFilterLowStock = () => {
    setInventoryInitialFilter('low_stock');
    setActiveTab('inventory');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800 antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        onOpenAddItem={() => setIsAddItemOpen(true)}
        onOpenStockIn={() => handleOpenStockIn()}
        onOpenStockOut={() => handleOpenStockOut()}
        onSelectLowStockFilter={handleFilterLowStock}
      />

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Navigation Sidebar */}
        <Sidebar activeTab={activeTab} onSelectTab={(tab) => {
          if (tab === 'stock_in') {
            handleOpenStockIn();
          } else if (tab === 'stock_out') {
            handleOpenStockOut();
          } else {
            setActiveTab(tab);
          }
        }} />

        {/* Main Content View Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              onOpenAddItem={() => setIsAddItemOpen(true)}
              onOpenStockIn={handleOpenStockIn}
              onOpenStockOut={handleOpenStockOut}
              onNavigateToTab={setActiveTab}
              onFilterLowStock={handleFilterLowStock}
              onViewItemDetails={handleOpenItemDetails}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryView
              onOpenAddItem={() => setIsAddItemOpen(true)}
              onOpenEditItem={handleOpenEditItem}
              onOpenItemDetails={handleOpenItemDetails}
              onOpenStockIn={handleOpenStockIn}
              onOpenStockOut={handleOpenStockOut}
              initialStockFilter={inventoryInitialFilter}
            />
          )}

          {activeTab === 'movements' && <StockMovementsView />}

          {activeTab === 'suppliers' && <SuppliersView />}

          {activeTab === 'reports' && <ReportsView />}

          {activeTab === 'users' && <UserManagementView />}

          {activeTab === 'backup' && <BackupRecoveryView />}
        </main>
      </div>

      {/* Global Modals */}
      <AddItemModal
        isOpen={isAddItemOpen}
        onClose={() => setIsAddItemOpen(false)}
      />

      <EditItemModal
        isOpen={Boolean(itemToEdit)}
        item={itemToEdit}
        onClose={() => setItemToEdit(null)}
      />

      <ItemDetailModal
        isOpen={Boolean(itemToView)}
        item={itemToView}
        onClose={() => setItemToView(null)}
        onOpenStockIn={handleOpenStockIn}
        onOpenStockOut={handleOpenStockOut}
      />

      <StockInModal
        isOpen={isStockInOpen}
        preselectedItemId={stockInItemId}
        onClose={() => {
          setIsStockInOpen(false);
          setStockInItemId(undefined);
        }}
      />

      <StockOutModal
        isOpen={isStockOutOpen}
        preselectedItemId={stockOutItemId}
        onClose={() => {
          setIsStockOutOpen(false);
          setStockOutItemId(undefined);
        }}
      />

      {/* Floating Action Notifications */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <InventoryProvider>
      <MainAppContent />
    </InventoryProvider>
  );
}
