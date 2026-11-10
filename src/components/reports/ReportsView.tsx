import React, { useState, useMemo } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { formatINR, formatDate, getStockStatusBadge } from '../../utils/formatters';
import { 
  FileText, 
  FileSpreadsheet, 
  Download, 
  Filter, 
  AlertTriangle, 
  Package, 
  History, 
  Truck,
  CheckCircle2,
  Calendar
} from 'lucide-react';

type ReportType = 'current_stock' | 'stock_movements' | 'low_stock' | 'supplier_purchases';

export const ReportsView: React.FC = () => {
  const { items, movements, suppliers, categories, getItemStockStatus } = useInventory();

  const [activeReport, setActiveReport] = useState<ReportType>('current_stock');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSupplier, setSelectedSupplier] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // 1. Current Stock Report Data
  const currentStockData = useMemo(() => {
    return items.filter(item => {
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) return false;
      return true;
    });
  }, [items, selectedCategory]);

  // 2. Stock Movements Report Data
  const stockMovementsData = useMemo(() => {
    return movements.filter(m => {
      if (startDate && m.transactionDate < startDate) return false;
      if (endDate && m.transactionDate > endDate) return false;
      return true;
    });
  }, [movements, startDate, endDate]);

  // 3. Low-Stock Report Data
  const lowStockData = useMemo(() => {
    return items.filter(item => item.active && item.currentStock <= item.minimumStock);
  }, [items]);

  // 4. Supplier / Purchase History Report Data
  const supplierPurchasesData = useMemo(() => {
    return movements.filter(m => {
      const isPurchase = m.movementType === 'stock_in' || m.supplierId;
      if (!isPurchase) return false;
      if (selectedSupplier !== 'all' && m.supplierId !== selectedSupplier) return false;
      if (startDate && m.transactionDate < startDate) return false;
      if (endDate && m.transactionDate > endDate) return false;
      return true;
    });
  }, [movements, selectedSupplier, startDate, endDate]);

  // CSV Export Handler
  const exportActiveReportCSV = () => {
    const today = new Date().toISOString().slice(0, 10);

    if (activeReport === 'current_stock') {
      const headers = ['SKU', 'Item Name', 'Category', 'Unit', 'Current Stock', 'Minimum Stock', 'Unit Cost (INR)', 'Stock Valuation (INR)', 'Status'];
      const rows = currentStockData.map(i => {
        const status = getItemStockStatus(i);
        return [
          `"${i.sku}"`,
          `"${i.name.replace(/"/g, '""')}"`,
          `"${i.categoryName}"`,
          `"${i.unit}"`,
          i.currentStock,
          i.minimumStock,
          i.purchasePrice.toFixed(2),
          (i.currentStock * i.purchasePrice).toFixed(2),
          `"${status}"`
        ];
      });
      triggerDownload(`Current_Stock_Report_${today}.csv`, headers, rows);
    } else if (activeReport === 'stock_movements') {
      const headers = ['Date', 'Reference No', 'SKU', 'Item Name', 'Movement Type', 'Quantity', 'Unit Cost (INR)', 'Reason', 'Supplier', 'Recorded By'];
      const rows = stockMovementsData.map(m => [
        `"${m.transactionDate}"`,
        `"${m.referenceNumber}"`,
        `"${m.itemSku}"`,
        `"${m.itemName.replace(/"/g, '""')}"`,
        `"${m.movementType}"`,
        m.movementType === 'stock_out' ? `-${m.quantity}` : `+${m.quantity}`,
        m.unitCost ? m.unitCost.toFixed(2) : '0.00',
        `"${m.reason.replace(/"/g, '""')}"`,
        `"${(m.supplierName || 'N/A').replace(/"/g, '""')}"`,
        `"${m.createdByName.replace(/"/g, '""')}"`
      ]);
      triggerDownload(`Stock_Movements_Report_${today}.csv`, headers, rows);
    } else if (activeReport === 'low_stock') {
      const headers = ['SKU', 'Item Name', 'Category', 'Unit', 'Current Stock', 'Minimum Stock Threshold', 'Deficit Quantity', 'Stock Status'];
      const rows = lowStockData.map(i => {
        const status = getItemStockStatus(i);
        const deficit = Math.max(0, i.minimumStock - i.currentStock);
        return [
          `"${i.sku}"`,
          `"${i.name.replace(/"/g, '""')}"`,
          `"${i.categoryName}"`,
          `"${i.unit}"`,
          i.currentStock,
          i.minimumStock,
          deficit,
          `"${status === 'out_of_stock' ? 'OUT OF STOCK' : 'LOW STOCK'}"`
        ];
      });
      triggerDownload(`Low_Stock_Reorder_Report_${today}.csv`, headers, rows);
    } else if (activeReport === 'supplier_purchases') {
      const headers = ['Date', 'Reference / Invoice', 'Supplier Name', 'SKU', 'Item Name', 'Quantity Received', 'Unit Cost (INR)', 'Total Amount (INR)', 'Notes'];
      const rows = supplierPurchasesData.map(m => [
        `"${m.transactionDate}"`,
        `"${m.referenceNumber}"`,
        `"${(m.supplierName || 'Unassigned').replace(/"/g, '""')}"`,
        `"${m.itemSku}"`,
        `"${m.itemName.replace(/"/g, '""')}"`,
        m.quantity,
        m.unitCost ? m.unitCost.toFixed(2) : '0.00',
        m.totalCost ? m.totalCost.toFixed(2) : (m.quantity * (m.unitCost || 0)).toFixed(2),
        `"${(m.notes || '').replace(/"/g, '""')}"`
      ]);
      triggerDownload(`Supplier_Purchase_Report_${today}.csv`, headers, rows);
    }
  };

  const triggerDownload = (filename: string, headers: string[], rows: any[][]) => {
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5">
      {/* View Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Inventory Reports & Data Export
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Standard MSME inventory reports with live filtering and structured CSV export.
          </p>
        </div>

        <button
          onClick={exportActiveReportCSV}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export Current Report (CSV)</span>
        </button>
      </div>

      {/* Report Selection Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <button
          onClick={() => setActiveReport('current_stock')}
          className={`p-3.5 rounded-xl border font-semibold text-left transition-all cursor-pointer flex items-center gap-3 ${
            activeReport === 'current_stock'
              ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Package className="w-5 h-5 shrink-0" />
          <div>
            <div className="font-bold">1. Current Stock</div>
            <div className={`text-[10px] ${activeReport === 'current_stock' ? 'text-indigo-200' : 'text-slate-400'}`}>
              Master stock & valuation
            </div>
          </div>
        </button>

        <button
          onClick={() => setActiveReport('stock_movements')}
          className={`p-3.5 rounded-xl border font-semibold text-left transition-all cursor-pointer flex items-center gap-3 ${
            activeReport === 'stock_movements'
              ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <History className="w-5 h-5 shrink-0" />
          <div>
            <div className="font-bold">2. Stock Movement</div>
            <div className={`text-[10px] ${activeReport === 'stock_movements' ? 'text-indigo-200' : 'text-slate-400'}`}>
              Receipts & issue trails
            </div>
          </div>
        </button>

        <button
          onClick={() => setActiveReport('low_stock')}
          className={`p-3.5 rounded-xl border font-semibold text-left transition-all cursor-pointer flex items-center gap-3 ${
            activeReport === 'low_stock'
              ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <div>
            <div className="font-bold">3. Low-Stock Reorder</div>
            <div className={`text-[10px] ${activeReport === 'low_stock' ? 'text-indigo-200' : 'text-slate-400'}`}>
              At or below minimum
            </div>
          </div>
        </button>

        <button
          onClick={() => setActiveReport('supplier_purchases')}
          className={`p-3.5 rounded-xl border font-semibold text-left transition-all cursor-pointer flex items-center gap-3 ${
            activeReport === 'supplier_purchases'
              ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Truck className="w-5 h-5 shrink-0" />
          <div>
            <div className="font-bold">4. Supplier History</div>
            <div className={`text-[10px] ${activeReport === 'supplier_purchases' ? 'text-indigo-200' : 'text-slate-400'}`}>
              Vendor purchases & ₹
            </div>
          </div>
        </button>
      </div>

      {/* Report Filter Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {activeReport === 'current_stock' && (
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50"
            >
              <option value="all">All Categories</option>
              {categories.map(c => (
                <option key={c.categoryId} value={c.categoryId}>{c.name}</option>
              ))}
            </select>
          )}

          {activeReport === 'supplier_purchases' && (
            <select
              value={selectedSupplier}
              onChange={e => setSelectedSupplier(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50"
            >
              <option value="all">All Suppliers</option>
              {suppliers.map(s => (
                <option key={s.supplierId} value={s.supplierId}>{s.name}</option>
              ))}
            </select>
          )}

          {(activeReport === 'stock_movements' || activeReport === 'supplier_purchases') && (
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Date Range:</span>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="px-2 py-1 border border-slate-200 rounded-lg bg-slate-50 text-xs"
              />
              <span className="text-slate-400">to</span>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="px-2 py-1 border border-slate-200 rounded-lg bg-slate-50 text-xs"
              />
            </div>
          )}
        </div>

        <button
          onClick={exportActiveReportCSV}
          className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Download .CSV Spreadsheet</span>
        </button>
      </div>

      {/* Report Table Display */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* REPORT 1: Current Stock */}
        {activeReport === 'current_stock' && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Item Name</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3 text-center">Unit</th>
                  <th className="py-3 px-3 text-center">Current Qty</th>
                  <th className="py-3 px-3 text-center">Min Safety</th>
                  <th className="py-3 px-3 text-right">Unit Cost (₹)</th>
                  <th className="py-3 px-3 text-right">Valuation (₹)</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentStockData.map(item => {
                  const status = getItemStockStatus(item);
                  const badge = getStockStatusBadge(status);
                  return (
                    <tr key={item.itemId} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-4 font-mono font-bold text-slate-900">{item.sku}</td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">{item.name}</td>
                      <td className="py-2.5 px-3 text-slate-600">{item.categoryName}</td>
                      <td className="py-2.5 px-3 text-center text-slate-500">{item.unit}</td>
                      <td className={`py-2.5 px-3 text-center font-bold ${
                        status === 'out_of_stock' ? 'text-rose-600' : status === 'low_stock' ? 'text-amber-600' : 'text-slate-900'
                      }`}>
                        {item.currentStock}
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-500">{item.minimumStock}</td>
                      <td className="py-2.5 px-3 text-right text-slate-700">{formatINR(item.purchasePrice)}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-emerald-700">
                        {formatINR(item.currentStock * item.purchasePrice)}
                      </td>
                      <td className="py-2.5 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}>
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* REPORT 2: Stock Movements */}
        {activeReport === 'stock_movements' && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Reference No.</th>
                  <th className="py-3 px-4">Item & SKU</th>
                  <th className="py-3 px-3">Movement Type</th>
                  <th className="py-3 px-3 text-right">Quantity</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stockMovementsData.map(m => {
                  const isPositive = m.movementType === 'stock_in' || m.movementType === 'opening';
                  return (
                    <tr key={m.movementId} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-4 text-slate-600 font-medium">{formatDate(m.transactionDate)}</td>
                      <td className="py-2.5 px-4 font-mono font-bold text-slate-900">{m.referenceNumber}</td>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">
                        {m.itemName} <span className="text-[11px] font-mono text-slate-500">({m.itemSku})</span>
                      </td>
                      <td className="py-2.5 px-3 uppercase text-[10px] font-bold">
                        {m.movementType.replace('_', ' ')}
                      </td>
                      <td className={`py-2.5 px-3 text-right font-bold ${isPositive ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {isPositive ? `+${m.quantity}` : `-${m.quantity}`}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">{m.reason}</td>
                      <td className="py-2.5 px-4 text-slate-600">{m.createdByName}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* REPORT 3: Low-Stock Reorder */}
        {activeReport === 'low_stock' && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3 text-center">Current Stock</th>
                  <th className="py-3 px-3 text-center">Safety Minimum</th>
                  <th className="py-3 px-3 text-center">Reorder Deficit</th>
                  <th className="py-3 px-3 text-right">Unit Cost (₹)</th>
                  <th className="py-3 px-4">Urgency Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lowStockData.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-500 font-medium">
                      No low-stock items detected. All inventory is adequately stocked!
                    </td>
                  </tr>
                ) : (
                  lowStockData.map(item => {
                    const status = getItemStockStatus(item);
                    const deficit = Math.max(0, item.minimumStock - item.currentStock);
                    return (
                      <tr key={item.itemId} className="hover:bg-slate-50/80">
                        <td className="py-2.5 px-4 font-mono font-bold text-slate-900">{item.sku}</td>
                        <td className="py-2.5 px-4 font-bold text-slate-900">{item.name}</td>
                        <td className="py-2.5 px-3 text-slate-600">{item.categoryName}</td>
                        <td className={`py-2.5 px-3 text-center font-bold ${status === 'out_of_stock' ? 'text-rose-600' : 'text-amber-600'}`}>
                          {item.currentStock} {item.unit}
                        </td>
                        <td className="py-2.5 px-3 text-center text-slate-600">{item.minimumStock} {item.unit}</td>
                        <td className="py-2.5 px-3 text-center font-bold text-rose-700">
                          +{deficit} {item.unit} required
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-700">{formatINR(item.purchasePrice)}</td>
                        <td className="py-2.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            status === 'out_of_stock' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {status === 'out_of_stock' ? 'CRITICAL (OUT OF STOCK)' : 'LOW STOCK ALERT'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* REPORT 4: Supplier Purchase History */}
        {activeReport === 'supplier_purchases' && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Challan / Invoice</th>
                  <th className="py-3 px-4">Supplier Enterprise</th>
                  <th className="py-3 px-4">Item Received</th>
                  <th className="py-3 px-3 text-right">Qty Received</th>
                  <th className="py-3 px-3 text-right">Unit Rate (₹)</th>
                  <th className="py-3 px-3 text-right">Total Consignment (₹)</th>
                  <th className="py-3 px-4">Receiver Staff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {supplierPurchasesData.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-500 font-medium">
                      No supplier purchases found matching the selected criteria.
                    </td>
                  </tr>
                ) : (
                  supplierPurchasesData.map(m => (
                    <tr key={m.movementId} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-4 text-slate-600 font-medium">{formatDate(m.transactionDate)}</td>
                      <td className="py-2.5 px-4 font-mono font-bold text-slate-900">{m.referenceNumber}</td>
                      <td className="py-2.5 px-4 font-semibold text-indigo-900">{m.supplierName || 'Direct / Internal'}</td>
                      <td className="py-2.5 px-4">
                        <span className="font-bold text-slate-900 block">{m.itemName}</span>
                        <span className="text-[11px] font-mono text-slate-500">SKU: {m.itemSku}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-emerald-700">+{m.quantity}</td>
                      <td className="py-2.5 px-3 text-right text-slate-700">{m.unitCost ? formatINR(m.unitCost) : '—'}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                        {m.totalCost ? formatINR(m.totalCost) : formatINR(m.quantity * (m.unitCost || 0))}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">{m.createdByName}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="bg-slate-50/80 p-3.5 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
          <span>Official MSME Management Report Format</span>
          <span>CSV Export contains UTF-8 formatted raw columns</span>
        </div>
      </div>
    </div>
  );
};
