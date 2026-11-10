import React, { useState, useMemo } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { Supplier, StockMovement } from '../../types/inventory';
import { formatDate, formatINR } from '../../utils/formatters';
import { SupplierModal } from './SupplierModal';
import { 
  Truck, 
  Search, 
  PlusCircle, 
  Edit3, 
  Phone, 
  Mail, 
  MapPin, 
  History, 
  Ban, 
  CheckCircle,
  X,
  FileSpreadsheet
} from 'lucide-react';

export const SuppliersView: React.FC = () => {
  const { suppliers, toggleSupplierActive, getMovementsBySupplier, currentUser } = useInventory();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [historyDrawerSupplier, setHistoryDrawerSupplier] = useState<Supplier | null>(null);

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter(s => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase().trim();
      return (
        s.name.toLowerCase().includes(q) ||
        (s.contactPerson && s.contactPerson.toLowerCase().includes(q)) ||
        (s.address && s.address.toLowerCase().includes(q))
      );
    });
  }, [suppliers, searchTerm]);

  const handleOpenAdd = () => {
    setSelectedSupplier(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sup: Supplier) => {
    setSelectedSupplier(sup);
    setIsModalOpen(true);
  };

  const activeSupplierMovements: StockMovement[] = historyDrawerSupplier 
    ? getMovementsBySupplier(historyDrawerSupplier.supplierId)
    : [];

  return (
    <div className="space-y-5">
      {/* View Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Supplier & Vendor Directory
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Maintain authorized industrial vendors, commercial notes, and stock-in purchase trails.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Register New Supplier</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search suppliers by name, contact person or location..."
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50"
          />
        </div>

        <span className="text-slate-500 font-medium">
          Showing <strong>{filteredSuppliers.length}</strong> registered vendors
        </span>
      </div>

      {/* Supplier Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSuppliers.length === 0 ? (
          <div className="md:col-span-2 p-12 text-center bg-white rounded-xl border border-slate-200">
            <Truck className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <h4 className="font-bold text-slate-800 text-sm">No suppliers found</h4>
            <p className="text-xs text-slate-500 mt-1">Try another search term or register a new vendor.</p>
          </div>
        ) : (
          filteredSuppliers.map(sup => {
            const supplierMovements = getMovementsBySupplier(sup.supplierId);
            const totalSuppliedValue = supplierMovements.reduce((acc, m) => acc + (m.totalCost || 0), 0);

            return (
              <div
                key={sup.supplierId}
                className={`bg-white rounded-xl border p-5 shadow-xs transition-all flex flex-col justify-between ${
                  sup.active ? 'border-slate-200 hover:border-slate-300' : 'border-slate-200 bg-slate-50/50 opacity-70'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm leading-snug">{sup.name}</h3>
                      {sup.contactPerson && (
                        <p className="text-xs font-medium text-slate-600 mt-0.5">
                          Contact: {sup.contactPerson}
                        </p>
                      )}
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border shrink-0 ${
                      sup.active 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}>
                      {sup.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  {/* Contact info list */}
                  <div className="mt-3.5 space-y-1.5 text-xs text-slate-600">
                    {sup.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-800">{sup.phone}</span>
                      </div>
                    )}
                    {sup.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{sup.email}</span>
                      </div>
                    )}
                    {sup.address && (
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span className="text-[11px] leading-relaxed line-clamp-2">{sup.address}</span>
                      </div>
                    )}
                  </div>

                  {sup.notes && (
                    <div className="mt-3 p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-[11px] text-slate-600">
                      <strong>Notes:</strong> {sup.notes}
                    </div>
                  )}
                </div>

                {/* Footer with Purchase Summary & Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Total Purchases</span>
                    <span className="font-bold text-emerald-700">
                      {supplierMovements.length} consignments ({formatINR(totalSuppliedValue)})
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setHistoryDrawerSupplier(sup)}
                      className="px-2.5 py-1 text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                    >
                      <History className="w-3.5 h-3.5" />
                      <span>History</span>
                    </button>

                    <button
                      onClick={() => handleOpenEdit(sup)}
                      className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                      title="Edit supplier"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    {currentUser.role === 'admin' && (
                      <button
                        onClick={() => toggleSupplierActive(sup.supplierId)}
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                          sup.active
                            ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 border-slate-200'
                            : 'text-emerald-600 hover:bg-emerald-50 border-emerald-200'
                        }`}
                        title={sup.active ? 'Deactivate supplier' : 'Reactivate supplier'}
                      >
                        {sup.active ? <Ban className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Supplier Modal */}
      <SupplierModal
        isOpen={isModalOpen}
        supplier={selectedSupplier}
        onClose={() => setIsModalOpen(false)}
      />

      {/* Purchase History Drawer / Modal */}
      {historyDrawerSupplier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Purchase History</h3>
                <p className="text-xs text-slate-300 font-medium">{historyDrawerSupplier.name}</p>
              </div>
              <button
                onClick={() => setHistoryDrawerSupplier(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[calc(80vh-100px)] overflow-y-auto text-xs">
              {activeSupplierMovements.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  <History className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="font-semibold text-slate-700">No purchase consignments recorded yet.</p>
                  <p className="text-xs text-slate-400 mt-0.5">Stock receipts linked to this supplier will appear here.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeSupplierMovements.map(m => (
                    <div key={m.movementId} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start justify-between gap-3">
                      <div>
                        <div className="font-bold text-slate-900">{m.itemName}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          Ref: {m.referenceNumber} • Date: {formatDate(m.transactionDate)}
                        </div>
                        {m.notes && <p className="text-[11px] text-slate-600 mt-1">{m.notes}</p>}
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-bold text-emerald-700 text-sm">+{m.quantity} units</div>
                        {m.totalCost ? (
                          <div className="text-[11px] text-slate-600">{formatINR(m.totalCost)}</div>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setHistoryDrawerSupplier(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-semibold transition-colors cursor-pointer text-xs"
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
