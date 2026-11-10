import React from 'react';
import { useInventory } from '../../context/InventoryContext';
import { 
  LayoutDashboard, 
  Package, 
  ArrowDownLeft, 
  ArrowUpRight, 
  History, 
  Users, 
  FileText, 
  Database, 
  Truck,
  AlertTriangle
} from 'lucide-react';

export type ActiveTab = 
  | 'dashboard' 
  | 'inventory' 
  | 'stock_in' 
  | 'stock_out' 
  | 'movements' 
  | 'suppliers' 
  | 'reports' 
  | 'users' 
  | 'backup';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSelectTab }) => {
  const { metrics, currentUser } = useInventory();

  const navItems = [
    { 
      id: 'dashboard' as ActiveTab, 
      label: 'Dashboard', 
      icon: LayoutDashboard,
      badge: null 
    },
    { 
      id: 'inventory' as ActiveTab, 
      label: 'Inventory Items', 
      icon: Package,
      badge: metrics.totalActiveItems 
    },
    { 
      id: 'stock_in' as ActiveTab, 
      label: 'Stock In (Receive)', 
      icon: ArrowDownLeft,
      badge: null 
    },
    { 
      id: 'stock_out' as ActiveTab, 
      label: 'Stock Out (Issue)', 
      icon: ArrowUpRight,
      badge: null 
    },
    { 
      id: 'movements' as ActiveTab, 
      label: 'Stock Movements Ledger', 
      icon: History,
      badge: null 
    },
    { 
      id: 'suppliers' as ActiveTab, 
      label: 'Suppliers Directory', 
      icon: Truck,
      badge: null 
    },
    { 
      id: 'reports' as ActiveTab, 
      label: 'Reports & CSV Export', 
      icon: FileText,
      badge: null 
    },
    { 
      id: 'users' as ActiveTab, 
      label: 'User Management', 
      icon: Users,
      badge: currentUser.role === 'admin' ? 'Admin' : 'Staff (View Only)' 
    },
    { 
      id: 'backup' as ActiveTab, 
      label: 'Backup & Recovery', 
      icon: Database,
      badge: null 
    },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 min-h-[calc(100vh-85px)] border-r border-slate-800">
      <div className="p-4 border-b border-slate-800">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Enterprise Workspace
        </div>
        <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700/60">
          <div className="text-sm font-semibold text-white">Punjab MSME Unit-1</div>
          <div className="text-xs text-slate-400 mt-0.5">GSTIN: 03AAAAA0000A1Z5 (Demo)</div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-300 pt-2 border-t border-slate-700/50">
            <span>Valuation:</span>
            <span className="font-semibold text-emerald-400">
              ₹{metrics.totalInventoryValuation.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer text-left ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge !== null && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                    isActive
                      ? 'bg-indigo-700 text-white'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Low Stock Warning Banner in Sidebar */}
      {(metrics.lowStockItemsCount > 0 || metrics.outOfStockItemsCount > 0) && (
        <div className="p-3 m-3 bg-amber-950/40 border border-amber-800/60 rounded-xl">
          <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
            <span>Stock Attention Required</span>
          </div>
          <p className="text-[11px] text-amber-200/80 mt-1">
            {metrics.outOfStockItemsCount > 0 && `${metrics.outOfStockItemsCount} out of stock. `}
            {metrics.lowStockItemsCount > 0 && `${metrics.lowStockItemsCount} low stock.`}
          </p>
          <button
            onClick={() => onSelectTab('inventory')}
            className="mt-2 w-full py-1.5 px-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-[11px] rounded-lg transition-colors cursor-pointer text-center block"
          >
            Review Inventory
          </button>
        </div>
      )}

      {/* Academic Citation Footer */}
      <div className="p-4 border-t border-slate-800 text-[11px] text-slate-500">
        <div>CAP:205 Academic Project</div>
        <div className="text-slate-400">Lovely Professional University</div>
      </div>
    </aside>
  );
};
