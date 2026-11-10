import React, { useState, useMemo } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { MovementType, StockMovement } from '../../types/inventory';
import { formatDate, formatDateTime, formatINR } from '../../utils/formatters';
import { 
  History, 
  Search, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Filter, 
  X, 
  FileSpreadsheet,
  Calendar,
  Layers
} from 'lucide-react';

export const StockMovementsView: React.FC = () => {
  const { movements, items } = useInventory();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<MovementType | 'all'>('all');
  const [selectedItemId, setSelectedItemId] = useState<string>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredMovements = useMemo(() => {
    return movements.filter(m => {
      // Type filter
      if (selectedType !== 'all' && m.movementType !== selectedType) {
        return false;
      }

      // Item filter
      if (selectedItemId !== 'all' && m.itemId !== selectedItemId) {
        return false;
      }

      // Date Range
      if (startDate && m.transactionDate < startDate) {
        return false;
      }
      if (endDate && m.transactionDate > endDate) {
        return false;
      }

      // Search (Reference, Item Name, SKU, Reason, User)
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        const matchesRef = m.referenceNumber.toLowerCase().includes(q);
        const matchesName = m.itemName.toLowerCase().includes(q);
        const matchesSku = m.itemSku.toLowerCase().includes(q);
        const matchesReason = m.reason.toLowerCase().includes(q);
        const matchesUser = m.createdByName.toLowerCase().includes(q);
        if (!matchesRef && !matchesName && !matchesSku && !matchesReason && !matchesUser) {
          return false;
        }
      }

      return true;
    });
  }, [movements, selectedType, selectedItemId, startDate, endDate, searchTerm]);

  const hasActiveFilters = searchTerm !== '' || selectedType !== 'all' || selectedItemId !== 'all' || startDate !== '' || endDate !== '';

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedType('all');
    setSelectedItemId('all');
    setStartDate('');
    setEndDate('');
  };

  // CSV Export for Stock Movement Ledger
  const handleExportCSV = () => {
    const headers = [
      'Transaction Date',
      'Reference Number',
      'SKU',
      'Item Name',
      'Movement Type',
      'Quantity',
      'Unit Cost (INR)',
      'Total Value (INR)',
      'Reason / Purpose',
      'Supplier',
      'Recorded By',
      'Notes'
    ];

    const rows = filteredMovements.map(m => [
      `"${m.transactionDate}"`,
      `"${m.referenceNumber}"`,
      `"${m.itemSku}"`,
      `"${m.itemName.replace(/"/g, '""')}"`,
      `"${m.movementType}"`,
      m.movementType === 'stock_out' ? `-${m.quantity}` : `+${m.quantity}`,
      m.unitCost ? m.unitCost.toFixed(2) : '0.00',
      m.totalCost ? m.totalCost.toFixed(2) : '0.00',
      `"${m.reason.replace(/"/g, '""')}"`,
      `"${(m.supplierName || 'N/A').replace(/"/g, '""')}"`,
      `"${m.createdByName.replace(/"/g, '""')}"`,
      `"${(m.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Stock_Movements_Ledger_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Stock Movement Audit Ledger
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Immutable transaction record for goods receipt, issues, production consumption and audits.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          <span>Export Filtered Ledger (CSV)</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search reference, SKU, item..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50"
            />
          </div>

          {/* Movement Type */}
          <div>
            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50"
            >
              <option value="all">All Movement Types</option>
              <option value="opening">Opening Stock</option>
              <option value="stock_in">Stock In (Receipt)</option>
              <option value="stock_out">Stock Out (Issue)</option>
              <option value="adjustment_in">Adjustment In</option>
              <option value="adjustment_out">Adjustment Out</option>
              <option value="reversal">Reversal Entry</option>
            </select>
          </div>

          {/* Item Filter */}
          <div>
            <select
              value={selectedItemId}
              onChange={e => setSelectedItemId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50"
            >
              <option value="all">All Items ({items.length})</option>
              {items.map(i => (
                <option key={i.itemId} value={i.itemId}>
                  {i.sku} — {i.name}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-400 font-medium">From:</span>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50"
            />
          </div>

          {/* End Date & Reset */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 font-medium">To:</span>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50"
            />
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                title="Reset filters"
                className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center gap-2 text-slate-500 pt-1 border-t border-slate-100">
            <Filter className="w-3.5 h-3.5 text-indigo-500" />
            <span>Found <strong>{filteredMovements.length}</strong> matching ledger transactions.</span>
            <button
              onClick={resetFilters}
              className="text-indigo-600 hover:underline font-semibold ml-1 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Movements Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          {filteredMovements.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <History className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <h3 className="font-bold text-slate-800 text-sm">No transaction records found</h3>
              <p className="text-xs text-slate-500 mt-1">Try broadening your search term or date range.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Reference No.</th>
                  <th className="py-3 px-4">Item & SKU</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3 text-right">Quantity</th>
                  <th className="py-3 px-3 text-right">Unit Value (₹)</th>
                  <th className="py-3 px-4">Reason / Notes</th>
                  <th className="py-3 px-4">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMovements.map(mov => {
                  const isPositive = mov.movementType === 'stock_in' || mov.movementType === 'opening' || mov.movementType === 'adjustment_in';
                  
                  let badgeClass = 'bg-slate-100 text-slate-700 border-slate-200';
                  if (mov.movementType === 'stock_in') badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-200';
                  if (mov.movementType === 'stock_out') badgeClass = 'bg-rose-100 text-rose-800 border-rose-200';
                  if (mov.movementType === 'opening') badgeClass = 'bg-indigo-100 text-indigo-800 border-indigo-200';

                  return (
                    <tr key={mov.movementId} className="hover:bg-slate-50/80 transition-colors">
                      {/* Date */}
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap font-medium">
                        {formatDate(mov.transactionDate)}
                        <span className="block text-[10px] text-slate-400">
                          {formatDateTime(mov.createdAt).split(',')[1]}
                        </span>
                      </td>

                      {/* Reference */}
                      <td className="py-3 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {mov.referenceNumber}
                      </td>

                      {/* Item */}
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-900 block">{mov.itemName}</span>
                        <span className="text-[11px] font-mono text-slate-500">SKU: {mov.itemSku}</span>
                      </td>

                      {/* Type Badge */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${badgeClass}`}>
                          {isPositive ? <ArrowDownLeft className="w-3 h-3 text-emerald-600" /> : <ArrowUpRight className="w-3 h-3 text-rose-600" />}
                          {mov.movementType.replace('_', ' ')}
                        </span>
                      </td>

                      {/* Quantity */}
                      <td className={`py-3 px-3 text-right font-bold text-sm whitespace-nowrap ${
                        isPositive ? 'text-emerald-700' : 'text-rose-700'
                      }`}>
                        {isPositive ? `+${mov.quantity}` : `-${mov.quantity}`}
                      </td>

                      {/* Unit Value */}
                      <td className="py-3 px-3 text-right text-slate-800 font-medium whitespace-nowrap">
                        {mov.unitCost ? formatINR(mov.unitCost) : '—'}
                      </td>

                      {/* Reason & Notes */}
                      <td className="py-3 px-4 max-w-xs">
                        <span className="font-semibold text-slate-800 block">{mov.reason}</span>
                        {mov.supplierName && (
                          <span className="text-[11px] text-indigo-600 block">Supplier: {mov.supplierName}</span>
                        )}
                        {mov.notes && (
                          <p className="text-[11px] text-slate-500 truncate" title={mov.notes}>
                            {mov.notes}
                          </p>
                        )}
                      </td>

                      {/* Recorded By */}
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        <span className="font-medium text-slate-800 block">{mov.createdByName}</span>
                        <span className="text-[10px] text-slate-400 font-mono">UID: {mov.createdBy}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-slate-50/80 p-3.5 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
          <span>
            Total recorded transactions: <strong>{movements.length}</strong> movements in ledger
          </span>
          <span className="text-[11px] text-slate-400">
            Ledger records are permanent and append-only. No silent edits or deletions.
          </span>
        </div>
      </div>
    </div>
  );
};
