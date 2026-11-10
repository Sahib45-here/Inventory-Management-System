import React from 'react';
import { useInventory } from '../../context/InventoryContext';
import { formatINR, formatDate, getStockStatusBadge } from '../../utils/formatters';
import { 
  Package, 
  AlertTriangle, 
  XCircle, 
  Coins, 
  ArrowDownLeft, 
  ArrowUpRight, 
  PlusCircle, 
  History,
  CheckCircle2,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { InventoryItem } from '../../types/inventory';

interface DashboardViewProps {
  onOpenAddItem: () => void;
  onOpenStockIn: (preselectedItemId?: string) => void;
  onOpenStockOut: (preselectedItemId?: string) => void;
  onNavigateToTab: (tab: any) => void;
  onFilterLowStock: () => void;
  onViewItemDetails: (item: InventoryItem) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenAddItem,
  onOpenStockIn,
  onOpenStockOut,
  onNavigateToTab,
  onFilterLowStock,
  onViewItemDetails,
}) => {
  const { items, movements, metrics, getItemStockStatus } = useInventory();

  // Low stock and out of stock items
  const alertItems = items
    .filter(item => item.active && (item.currentStock <= item.minimumStock))
    .sort((a, b) => a.currentStock - b.currentStock);

  // Recent 6 stock movements
  const recentMovements = movements.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Welcome & Four Priority Actions Bar */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Inventory Operations Dashboard
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time stock ledger, minimum threshold tracking & MSME stock transactions.
          </p>
        </div>

        {/* The 4 Core Priority Actions */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <button
            onClick={onOpenAddItem}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>1. Add Item</span>
          </button>

          <button
            onClick={() => onOpenStockIn()}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>2. Stock In</span>
          </button>

          <button
            onClick={() => onOpenStockOut()}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>3. Stock Out</span>
          </button>

          <button
            onClick={onFilterLowStock}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>4. Check Low Stock</span>
          </button>
        </div>
      </div>

      {/* Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Active Items */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Active Products</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{metrics.totalActiveItems}</h3>
            <p className="text-[11px] text-slate-500 mt-1">Across 5 MSME categories</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
            <Package className="w-6 h-6" />
          </div>
        </div>

        {/* Low Stock Items */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Low Stock Items</p>
            <div className="flex items-baseline gap-2 mt-1">
              <h3 className="text-2xl font-bold text-amber-600">{metrics.lowStockItemsCount}</h3>
              <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                At/Below Min
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Requires purchase reorder</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        {/* Out of Stock Items */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Out of Stock</p>
            <div className="flex items-baseline gap-2 mt-1">
              <h3 className="text-2xl font-bold text-rose-600">{metrics.outOfStockItemsCount}</h3>
              <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                0 Units
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Blocked for stock-out issue</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
            <XCircle className="w-6 h-6" />
          </div>
        </div>

        {/* Total Inventory Valuation */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Inventory Valuation</p>
            <h3 className="text-xl sm:text-2xl font-bold text-emerald-700 mt-1">
              {formatINR(metrics.totalInventoryValuation)}
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">{metrics.totalUnitsInStock} total physical units</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
            <Coins className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Split: Low Stock Reorder List + Recent Stock Ledger Movements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Low Stock / Out of Stock List (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                Stock Replenishment Alerts ({alertItems.length})
              </h3>
            </div>
            <button
              onClick={() => onNavigateToTab('inventory')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              <span>View All Items</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-0 overflow-x-auto flex-1">
            {alertItems.length === 0 ? (
              <div className="p-8 text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
                <h4 className="font-bold text-slate-800 text-sm">All Inventory Healthy</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Every active product is currently above its minimum safety stock threshold.
                </p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-2.5 px-4">Item & SKU</th>
                    <th className="py-2.5 px-3 text-center">Current</th>
                    <th className="py-2.5 px-3 text-center">Min Level</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-4 text-right">Quick Restock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {alertItems.map(item => {
                    const status = getItemStockStatus(item);
                    const badge = getStockStatusBadge(status);

                    return (
                      <tr key={item.itemId} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4">
                          <button
                            onClick={() => onViewItemDetails(item)}
                            className="font-semibold text-slate-900 hover:text-indigo-600 text-left block cursor-pointer"
                          >
                            {item.name}
                          </button>
                          <span className="text-[11px] font-mono text-slate-500 block">
                            SKU: {item.sku} • {item.categoryName}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={`font-bold ${status === 'out_of_stock' ? 'text-rose-600' : 'text-amber-600'}`}>
                            {item.currentStock} {item.unit}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center text-slate-600 font-medium">
                          {item.minimumStock} {item.unit}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${badge.bg}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}></span>
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => onOpenStockIn(item.itemId)}
                            className="px-2.5 py-1 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                            <span>Stock In</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
          <div className="bg-slate-50/80 p-3 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Threshold formula: <code>Current Stock &le; Minimum Stock</code></span>
            <span>Zero stock items require immediate purchase receipt</span>
          </div>
        </div>

        {/* Right Column: Recent Stock Movements Stream (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                Recent Stock Movements
              </h3>
            </div>
            <button
              onClick={() => onNavigateToTab('movements')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Full Ledger</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-[380px]">
            {recentMovements.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No stock movements recorded yet.</p>
            ) : (
              recentMovements.map(mov => {
                const isStockIn = mov.movementType === 'stock_in' || mov.movementType === 'opening';
                return (
                  <div
                    key={mov.movementId}
                    className="p-3 rounded-lg border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition-colors flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isStockIn ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {isStockIn ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-xs text-slate-900 truncate">
                          {mov.itemName}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-slate-600">{mov.referenceNumber}</span>
                          <span>•</span>
                          <span>{mov.reason}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {formatDate(mov.transactionDate)} by {mov.createdByName}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className={`font-bold text-xs ${isStockIn ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {isStockIn ? `+${mov.quantity}` : `-${mov.quantity}`}
                      </div>
                      {mov.unitCost ? (
                        <div className="text-[10px] text-slate-500">
                          @{formatINR(mov.unitCost)}
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="bg-slate-50/80 p-3 border-t border-slate-200 text-center">
            <button
              onClick={() => onNavigateToTab('reports')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer inline-flex items-center gap-1"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Generate Audit & Movement Reports</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
