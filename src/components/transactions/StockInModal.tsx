import React, { useState, useEffect } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { formatINR } from '../../utils/formatters';
import { X, ArrowDownLeft, AlertCircle, CheckCircle, Truck, FileText } from 'lucide-react';

interface StockInModalProps {
  isOpen: boolean;
  preselectedItemId?: string;
  onClose: () => void;
}

export const StockInModal: React.FC<StockInModalProps> = ({
  isOpen,
  preselectedItemId,
  onClose,
}) => {
  const { items, suppliers, recordStockIn } = useInventory();

  const activeItems = items.filter(i => i.active);

  const [itemId, setItemId] = useState<string>(preselectedItemId || (activeItems[0]?.itemId || ''));
  const [quantity, setQuantity] = useState<number | ''>('');
  const [supplierId, setSupplierId] = useState<string>('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [unitCost, setUnitCost] = useState<number | ''>('');
  const [transactionDate, setTransactionDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedItem = items.find(i => i.itemId === itemId);

  useEffect(() => {
    if (preselectedItemId) {
      setItemId(preselectedItemId);
    } else if (activeItems.length > 0 && !itemId) {
      setItemId(activeItems[0].itemId);
    }
  }, [preselectedItemId, activeItems]);

  useEffect(() => {
    if (selectedItem) {
      setUnitCost(selectedItem.purchasePrice);
      // Generate default reference number
      const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const randomPart = Math.floor(1000 + Math.random() * 9000);
      setReferenceNumber(`IN-${datePart}-${randomPart}`);
    }
  }, [itemId]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!selectedItem) {
      setErrorMessage('Please select a valid inventory item.');
      return;
    }
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      setErrorMessage('Received quantity must be greater than zero.');
      return;
    }

    setIsSubmitting(true);
    const result = recordStockIn({
      itemId: selectedItem.itemId,
      quantity: qty,
      supplierId: supplierId || undefined,
      referenceNumber: referenceNumber.trim(),
      unitCost: unitCost !== '' ? Number(unitCost) : undefined,
      transactionDate,
      notes: notes.trim(),
    });
    setIsSubmitting(false);

    if (result.success) {
      setQuantity('');
      setNotes('');
      onClose();
    } else {
      setErrorMessage(result.error || 'Failed to record stock-in');
    }
  };

  const totalCalculatedCost = (Number(quantity) || 0) * (Number(unitCost) || 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="p-5 bg-emerald-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ArrowDownLeft className="w-5 h-5" />
            <div>
              <h3 className="font-bold text-base">Record Stock In (Goods Received)</h3>
              <p className="text-xs text-emerald-100">Increases inventory and updates ledger balance</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-emerald-200 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[calc(85vh-120px)] overflow-y-auto text-xs">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Select Item */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Select Inventory Item <span className="text-rose-500">*</span>
            </label>
            <select
              value={itemId}
              onChange={e => setItemId(e.target.value)}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white font-medium"
            >
              {activeItems.map(item => (
                <option key={item.itemId} value={item.itemId}>
                  {item.sku} — {item.name} (Current: {item.currentStock} {item.unit})
                </option>
              ))}
            </select>
          </div>

          {/* Selected Item Stock Context */}
          {selectedItem && (
            <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-emerald-950 font-bold block">{selectedItem.name}</span>
                <span className="text-[11px] text-emerald-800">
                  Current Stock: <strong>{selectedItem.currentStock} {selectedItem.unit}</strong> • Min: {selectedItem.minimumStock} {selectedItem.unit}
                </span>
              </div>
              <span className="text-xs font-semibold text-emerald-700 bg-white px-2 py-1 rounded-md border border-emerald-200">
                Unit: {selectedItem.unit}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Quantity Received */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Quantity Received <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={e => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 25"
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-bold text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
              {selectedItem && quantity !== '' && Number(quantity) > 0 && (
                <span className="text-[11px] text-emerald-700 font-semibold block mt-1">
                  New Stock will be: {selectedItem.currentStock + Number(quantity)} {selectedItem.unit}
                </span>
              )}
            </div>

            {/* Unit Cost in INR */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Unit Purchase Cost (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={unitCost}
                  onChange={e => setUnitCost(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="0.00"
                  className="w-full pl-7 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
              {totalCalculatedCost > 0 && (
                <span className="text-[11px] text-slate-600 block mt-1">
                  Total Cost: <strong>{formatINR(totalCalculatedCost)}</strong>
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Supplier */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Supplier (Optional)
              </label>
              <select
                value={supplierId}
                onChange={e => setSupplierId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
              >
                <option value="">No Supplier Selected (Internal / Other)</option>
                {suppliers.filter(s => s.active).map(s => (
                  <option key={s.supplierId} value={s.supplierId}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Reference Number / Invoice */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Invoice / Challan Reference <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={referenceNumber}
                onChange={e => setReferenceNumber(e.target.value)}
                placeholder="e.g. INV-2026-904"
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Transaction Date */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Receipt Date <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={transactionDate}
              onChange={e => setTransactionDate(e.target.value)}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Notes / Delivery Inspection Remarks
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Batch #42 inspected; physical seals verified."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>{isSubmitting ? 'Receiving...' : 'Confirm Stock Receipt'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
