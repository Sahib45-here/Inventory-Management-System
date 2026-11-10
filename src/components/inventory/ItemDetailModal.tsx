import React from 'react';
import { useInventory } from '../../context/InventoryContext';
import { InventoryItem } from '../../types/inventory';
import { formatINR, formatDate, formatDateTime, getStockStatusBadge } from '../../utils/formatters';
import { 
  X, 
  Package, 
  ArrowDownLeft, 
  ArrowUpRight, 
  History, 
  Tag, 
  Coins, 
  Calendar,
  Layers,
  FileSpreadsheet
} from 'lucide-react';

interface ItemDetailModalProps {
  isOpen: boolean;
  item: InventoryItem | null;
  onClose: () => void;
  onOpenStockIn: (itemId: string) => void;
  onOpenStockOut: (itemId: string) => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  isOpen,
  item,
  onClose,
  onOpenStockIn,
  onOpenStockOut,
}) => {
  const { getMovementsByItem, getItemStockStatus } = useInventory();

  if (!isOpen || !item) return null;

  const itemMovements = getMovementsByItem(item.itemId);
  const status = getItemStockStatus(item);
  const badge = getStockStatusBadge(status);
  const valuation = item.currentStock * item.purchasePrice;

  // Percentage towards safety stock threshold
  const safetyRatio = item.minimumStock > 0 ? Math.min(100, Math.round((item.currentStock / item.minimumStock) * 100)) : 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-lg text-white">{item.name}</h3>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}></span>
                  {badge.label}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                SKU: {item.sku} • Category: {item.categoryName} • Unit: {item.unit}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[calc(85vh-120px)] overflow-y-auto text-xs">
          {/* Stock Meter & KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Current Stock</span>
              <div className="text-xl font-bold text-slate-900 mt-1">
                {item.currentStock} <span className="text-xs font-normal text-slate-500">{item.unit}</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    status === 'out_of_stock' ? 'bg-rose-500 w-0' : status === 'low_stock' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(5, safetyRatio))}%` }}
                />
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Min Safety Level</span>
              <div className="text-xl font-bold text-slate-800 mt-1">
                {item.minimumStock} <span className="text-xs font-normal text-slate-500">{item.unit}</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1.5">Alerts when stock &le; threshold</p>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Stock Valuation</span>
              <div className="text-xl font-bold text-emerald-700 mt-1">
                {formatINR(valuation)}
              </div>
              <p className="text-[10px] text-slate-500 mt-1.5">At {formatINR(item.purchasePrice)}/{item.unit}</p>
            </div>
          </div>

          {/* Quick Transaction Action Trigger */}
          <div className="p-3 bg-slate-100/70 border border-slate-200 rounded-xl flex items-center justify-between">
            <span className="font-semibold text-slate-700">Quick Actions for this Item:</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onClose();
                  onOpenStockIn(item.itemId);
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowDownLeft className="w-3.5 h-3.5" />
                <span>Stock In</span>
              </button>
              <button
                onClick={() => {
                  onClose();
                  onOpenStockOut(item.itemId);
                }}
                disabled={item.currentStock <= 0}
                className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-colors ${
                  item.currentStock <= 0
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-rose-600 hover:bg-rose-700 text-white cursor-pointer'
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>Stock Out</span>
              </button>
            </div>
          </div>

          {/* Item Details Breakdown */}
          <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
            <div className="p-3 bg-slate-50 font-semibold text-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>Specification & Catalog Metadata</span>
            </div>
            <div className="p-3 grid grid-cols-2 gap-3">
              <div>
                <span className="text-slate-400">Description:</span>
                <p className="font-medium text-slate-800 mt-0.5">{item.description || 'No description provided.'}</p>
              </div>
              <div>
                <span className="text-slate-400">Selling Price:</span>
                <p className="font-medium text-slate-800 mt-0.5">{item.sellingPrice ? formatINR(item.sellingPrice) : 'Not specified'}</p>
              </div>
              <div>
                <span className="text-slate-400">Catalog Added:</span>
                <p className="font-medium text-slate-800 mt-0.5">{formatDateTime(item.createdAt)}</p>
              </div>
              <div>
                <span className="text-slate-400">Last Modified:</span>
                <p className="font-medium text-slate-800 mt-0.5">{formatDateTime(item.updatedAt)}</p>
              </div>
            </div>
          </div>

          {/* Audit Ledger for this Item */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-3 bg-slate-50 font-semibold text-slate-800 flex items-center justify-between border-b border-slate-200">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-600" />
                <span>Transaction History for {item.sku} ({itemMovements.length})</span>
              </div>
              <span className="text-[11px] text-slate-500 font-normal">Permanent immutable ledger</span>
            </div>

            <div className="max-h-56 overflow-y-auto">
              {itemMovements.length === 0 ? (
                <p className="p-4 text-center text-slate-500">No transactions recorded for this item.</p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 text-[10px] uppercase font-semibold">
                    <tr>
                      <th className="py-2 px-3">Date</th>
                      <th className="py-2 px-3">Reference</th>
                      <th className="py-2 px-3">Type</th>
                      <th className="py-2 px-3 text-right">Qty</th>
                      <th className="py-2 px-3">Reason / Supplier</th>
                      <th className="py-2 px-3">Recorded By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {itemMovements.map(mov => {
                      const isPositive = mov.movementType === 'stock_in' || mov.movementType === 'opening';
                      return (
                        <tr key={mov.movementId} className="hover:bg-slate-50/60">
                          <td className="py-2.5 px-3 text-slate-600 font-medium">
                            {formatDate(mov.transactionDate)}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-semibold text-slate-800">
                            {mov.referenceNumber}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              isPositive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {mov.movementType.replace('_', ' ')}
                            </span>
                          </td>
                          <td className={`py-2.5 px-3 text-right font-bold ${
                            isPositive ? 'text-emerald-700' : 'text-rose-700'
                          }`}>
                            {isPositive ? `+${mov.quantity}` : `-${mov.quantity}`}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">
                            {mov.reason} {mov.supplierName ? `(${mov.supplierName})` : ''}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 text-[11px]">
                            {mov.createdByName}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-semibold transition-colors cursor-pointer"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
