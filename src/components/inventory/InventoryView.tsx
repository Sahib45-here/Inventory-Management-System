import React, { useState, useMemo } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { formatINR, getStockStatusBadge } from '../../utils/formatters';
import { InventoryItem, StockStatus } from '../../types/inventory';
import { 
  Package, 
  Search, 
  PlusCircle, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Eye, 
  Edit3, 
  Ban, 
  CheckCircle,
  Filter,
  X,
  AlertTriangle
} from 'lucide-react';

interface InventoryViewProps {
  onOpenAddItem: () => void;
  onOpenEditItem: (item: InventoryItem) => void;
  onOpenItemDetails: (item: InventoryItem) => void;
  onOpenStockIn: (itemId: string) => void;
  onOpenStockOut: (itemId: string) => void;
  initialStockFilter?: StockStatus | 'all';
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  onOpenAddItem,
  onOpenEditItem,
  onOpenItemDetails,
  onOpenStockIn,
  onOpenStockOut,
  initialStockFilter = 'all',
}) => {
  const { items, categories, toggleItemActive, getItemStockStatus, currentUser } = useInventory();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<StockStatus | 'all'>(initialStockFilter);
  const [showInactive, setShowInactive] = useState(false);

  // Filtered Items logic
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      // Inactive filter
      if (!showInactive && !item.active) return false;
      if (showInactive && item.active) return false;

      // Category filter
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false;
      }

      // Stock status filter
      if (selectedStatus !== 'all') {
        const itemStatus = getItemStockStatus(item);
        if (itemStatus !== selectedStatus) {
          return false;
        }
      }

      // Search term (Name or SKU)
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesSku = item.sku.toLowerCase().includes(query);
        const matchesCategory = item.categoryName.toLowerCase().includes(query);
        if (!matchesName && !matchesSku && !matchesCategory) return false;
      }

      return true;
    });
  }, [items, selectedCategory, selectedStatus, searchTerm, showInactive, getItemStockStatus]);

  const hasActiveFilters = searchTerm !== '' || selectedCategory !== 'all' || selectedStatus !== 'all' || showInactive;

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedStatus('all');
    setShowInactive(false);
  };

  return (
    <div className="space-y-5">
      {/* View Header with Add Item CTA */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Inventory Master Catalog
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage SKU codes, categories, units of measurement and safety thresholds.
          </p>
        </div>

        <button
          onClick={onOpenAddItem}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Item</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search SKU or Name */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search by SKU or Item Name..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50"
            >
              <option value="all">All Categories ({categories.length})</option>
              {categories.map(c => (
                <option key={c.categoryId} value={c.categoryId}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Stock Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value as any)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50"
            >
              <option value="all">All Stock Statuses</option>
              <option value="healthy">Healthy Stock (&gt; Min)</option>
              <option value="low_stock">Low Stock (&le; Min)</option>
              <option value="out_of_stock">Out of Stock (0 Units)</option>
            </select>
          </div>

          {/* Active / Inactive Toggle & Reset */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowInactive(!showInactive)}
              className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer text-center ${
                showInactive
                  ? 'bg-slate-800 text-white border-slate-900'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {showInactive ? 'Showing Inactive Items' : 'Active Items'}
            </button>

            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                title="Reset all filters"
                className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center gap-2 text-xs text-slate-500 pt-1 border-t border-slate-100">
            <Filter className="w-3.5 h-3.5 text-indigo-500" />
            <span>Showing {filteredItems.length} matching inventory records.</span>
            <button
              onClick={resetFilters}
              className="text-indigo-600 hover:underline font-semibold ml-1 cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          {filteredItems.length === 0 ? (
            <div className="p-12 text-center">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-bold text-slate-800 text-sm">No items found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No inventory records match the current filter criteria or search query.
              </p>
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="mt-4 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  Clear search and filters
                </button>
              )}
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">SKU / Code</th>
                  <th className="py-3 px-4">Product Name & Category</th>
                  <th className="py-3 px-3 text-center">Available Stock</th>
                  <th className="py-3 px-3 text-center">Safety Min</th>
                  <th className="py-3 px-3">Stock Status</th>
                  <th className="py-3 px-3 text-right">Unit Cost (₹)</th>
                  <th className="py-3 px-4 text-center">Direct Stock Action</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map(item => {
                  const status = getItemStockStatus(item);
                  const badge = getStockStatusBadge(status);

                  return (
                    <tr
                      key={item.itemId}
                      className={`hover:bg-slate-50/80 transition-colors ${!item.active ? 'opacity-60 bg-slate-50/40' : ''}`}
                    >
                      {/* SKU */}
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {item.sku}
                      </td>

                      {/* Name & Category */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => onOpenItemDetails(item)}
                          className="font-bold text-slate-900 hover:text-indigo-600 text-left block cursor-pointer"
                        >
                          {item.name}
                        </button>
                        <span className="text-[11px] text-slate-500 block">
                          {item.categoryName} • Unit: <span className="font-semibold text-slate-700">{item.unit}</span>
                        </span>
                      </td>

                      {/* Current Stock */}
                      <td className="py-3.5 px-3 text-center">
                        <div className={`font-bold text-sm ${status === 'out_of_stock' ? 'text-rose-600' : status === 'low_stock' ? 'text-amber-600' : 'text-slate-900'}`}>
                          {item.currentStock}
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium">{item.unit}</span>
                      </td>

                      {/* Min Safety Stock */}
                      <td className="py-3.5 px-3 text-center text-slate-600 font-medium">
                        {item.minimumStock} {item.unit}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-3">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.bg}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}></span>
                          {badge.label}
                        </span>
                      </td>

                      {/* Unit Price */}
                      <td className="py-3.5 px-3 text-right font-semibold text-slate-800">
                        {formatINR(item.purchasePrice)}
                      </td>

                      {/* Fast Stock-In / Stock-Out Buttons */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => onOpenStockIn(item.itemId)}
                            title={`Stock In ${item.name}`}
                            className="p-1.5 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors cursor-pointer"
                          >
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onOpenStockOut(item.itemId)}
                            disabled={item.currentStock <= 0}
                            title={item.currentStock <= 0 ? 'Out of stock - Cannot issue' : `Stock Out ${item.name}`}
                            className={`p-1.5 rounded-md border transition-colors ${
                              item.currentStock <= 0
                                ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
                                : 'text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer'
                            }`}
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      {/* Actions: View, Edit, Deactivate */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => onOpenItemDetails(item)}
                            title="View item card & history"
                            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onOpenEditItem(item)}
                            title="Edit item specifications"
                            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          {currentUser.role === 'admin' && (
                            <button
                              onClick={() => toggleItemActive(item.itemId)}
                              title={item.active ? 'Deactivate item' : 'Reactivate item'}
                              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                                item.active
                                  ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                                  : 'text-emerald-600 hover:bg-emerald-50'
                              }`}
                            >
                              {item.active ? <Ban className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-slate-50/80 p-3.5 border-t border-slate-200 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            Total items displayed: <strong>{filteredItems.length}</strong> of {items.length} records
          </span>
          <span className="text-[11px] text-slate-400">
            Note: Current stock cannot be overwritten via edit. Stock changes only through recorded movements.
          </span>
        </div>
      </div>
    </div>
  );
};
