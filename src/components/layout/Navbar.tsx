import React from 'react';
import { useInventory } from '../../context/InventoryContext';
import { 
  Building2, 
  ShieldCheck, 
  User as UserIcon, 
  PlusCircle, 
  ArrowDownLeft, 
  ArrowUpRight, 
  RotateCcw,
  AlertTriangle
} from 'lucide-react';

interface NavbarProps {
  onOpenAddItem: () => void;
  onOpenStockIn: () => void;
  onOpenStockOut: () => void;
  onSelectLowStockFilter: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAddItem,
  onOpenStockIn,
  onOpenStockOut,
  onSelectLowStockFilter,
}) => {
  const { currentUser, switchRole, resetToDemoData, metrics } = useInventory();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      {/* Top Banner: PRD Requirement - DEMO DATA Watermark */}
      <div className="bg-amber-500 text-amber-950 px-4 py-1 text-xs font-medium flex items-center justify-between border-b border-amber-600">
        <div className="flex items-center gap-2">
          <span className="bg-amber-950 text-amber-200 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
            DEMO DATA WORKSPACE
          </span>
          <span className="hidden sm:inline">
            Academic Prototype for Indian MSME Inventory Management (CAP:205)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={resetToDemoData}
            title="Reset workspace back to original sample dataset"
            className="flex items-center gap-1 text-[11px] font-semibold text-amber-950 hover:text-black underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Demo Data
          </button>
        </div>
      </div>

      <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Brand & MSME Identity */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-slate-900 text-base sm:text-lg leading-tight truncate">
                Punjab Precision Tools & Hardware
              </h1>
              <span className="hidden md:inline-flex items-center text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-mono border border-slate-200">
                MSME / Ludhiana
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate">
              Smart Inventory Management System • Currency: INR (₹)
            </p>
          </div>
        </div>

        {/* Quick Action Center: Priority 4 Workflows */}
        <div className="hidden lg:flex items-center gap-2">
          <button
            onClick={onOpenAddItem}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Item</span>
          </button>

          <button
            onClick={onOpenStockIn}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>Stock In</span>
          </button>

          <button
            onClick={onOpenStockOut}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Stock Out</span>
          </button>

          {(metrics.lowStockItemsCount > 0 || metrics.outOfStockItemsCount > 0) && (
            <button
              onClick={onSelectLowStockFilter}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-lg transition-colors cursor-pointer animate-pulse"
            >
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Low Stock ({metrics.lowStockItemsCount + metrics.outOfStockItemsCount})</span>
            </button>
          )}
        </div>

        {/* User Session & Role Switcher */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-bold text-slate-800 flex items-center justify-end gap-1.5">
              <span>{currentUser.displayName}</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                currentUser.role === 'admin' 
                  ? 'bg-purple-100 text-purple-700 border border-purple-200' 
                  : 'bg-blue-100 text-blue-700 border border-blue-200'
              }`}>
                {currentUser.role}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">{currentUser.email}</p>
          </div>

          {/* Quick Role Toggle for testing RBAC */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => switchRole('admin')}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                currentUser.role === 'admin'
                  ? 'bg-white text-purple-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Test application as Administrator"
            >
              Admin
            </button>
            <button
              onClick={() => switchRole('staff')}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                currentUser.role === 'staff'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Test application as Storekeeper / Staff (restricted permissions)"
            >
              Staff
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
