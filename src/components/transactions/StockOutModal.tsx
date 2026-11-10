import React, { useState, useEffect } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { StockOutReason } from '../../types/inventory';
import { X, ArrowUpRight, AlertTriangle, AlertCircle, ShieldAlert } from 'lucide-react';

interface StockOutModalProps {
  isOpen: boolean;
  preselectedItemId?: string;
  onClose: () => void;
}

const STOCK_OUT_REASONS: StockOutReason[] = [
  'Sale',
  'Internal Issue',
  'Production Consumption',
  'Damage / Wastage',
  'Other',
];

export const StockOutModal: React.FC<StockOutModalProps> = ({
  isOpen,
  preselectedItemId,
  onClose,
}) => {
  const { items, recordStockOut } = useInventory();

  const activeItems = items.filter(i => i.active);

  const [itemId, setItemId] = useState<string>(preselectedItemId || (activeItems[0]?.itemId || ''));
  const [quantity, setQuantity] = useState<number | ''>('');
  const [reason, setReason] = useState<StockOutReason>('Production Consumption');
  const [referenceNumber, setReferenceNumber] = useState('');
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
      // Generate default reference number
      const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const randomPart = Math.floor(1000 + Math.random() * 9000);
      setReferenceNumber(`OUT-${datePart}-${randomPart}`);
      setErrorMessage('');
    }
  }, [itemId]);

  if (!isOpen) return null;

  const currentAvailableStock = selectedItem ? selectedItem.currentStock : 0;
  const numQty = Number(quantity) || 0;
  const isOverdraft = numQty > currentAvailableStock;
  const isOutOfStock = currentAvailableStock <= 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!selectedItem) {
      setErrorMessage('Please select an item.');
      return;
    }
    if (isOutOfStock) {
      setErrorMessage(`Cannot issue: ${selectedItem.name} has 0 ${selectedItem.unit} available in stock.`);
      return;
    }
    if (!numQty || numQty <= 0) {
      setErrorMessage('Quantity issued must be greater than zero.');
      return;
    }
    // NON-NEGOTIABLE STRICT VALIDATION
    if (isOverdraft) {
      setErrorMessage(
        `Critical Validation Failed: Requested ${numQty} ${selectedItem.unit}, but only ${currentAvailableStock} ${selectedItem.unit} is available. Negative stock is forbidden.`
      );
      return;
    }

    setIsSubmitting(true);
    const result = recordStockOut({
      itemId: selectedItem.itemId,
      quantity: numQty,
      reason,
      referenceNumber: referenceNumber.trim(),
      transactionDate,
      notes: notes.trim(),
    });
    setIsSubmitting(false);

    if (result.success) {
      setQuantity('');
      setNotes('');
      onClose();
    } else {
      setErrorMessage(result.error || 'Failed to record stock-out');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="p-5 bg-rose-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ArrowUpRight className="w-5 h-5" />
            <div>
              <h3 className="font-bold text-base">Record Stock Out (Issue / Dispatch)</h3>
              <p className="text-xs text-rose-100">Deducts inventory & enforces negative-stock integrity</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-rose-200 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[calc(85vh-120px)] overflow-y-auto text-xs">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl flex items-start gap-2.5 text-rose-900 font-medium">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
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
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white font-medium"
            >
              {activeItems.map(item => (
                <option key={item.itemId} value={item.itemId}>
                  {item.sku} — {item.name} ({item.currentStock} {item.unit} in stock)
                </option>
              ))}
            </select>
          </div>

          {/* Prominent Available Stock Display (PRD Non-Negotiable Requirement) */}
          {selectedItem && (
            <div className={`p-4 rounded-xl border flex items-center justify-between ${
              isOutOfStock 
                ? 'bg-rose-100 border-rose-300 text-rose-900' 
                : currentAvailableStock <= selectedItem.minimumStock 
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-slate-100 border-slate-300 text-slate-800'
            }`}>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider block">
                  Available Stock Before Issue:
                </span>
                <span className="text-2xl font-black">
                  {currentAvailableStock} <span className="text-sm font-semibold">{selectedItem.unit}</span>
                </span>
                <span className="text-[11px] block mt-0.5 opacity-80">
                  Min Safety Level: {selectedItem.minimumStock} {selectedItem.unit}
                </span>
              </div>

              {isOutOfStock ? (
                <span className="px-3 py-1 bg-rose-600 text-white font-bold rounded-lg text-xs">
                  OUT OF STOCK
                </span>
              ) : currentAvailableStock <= selectedItem.minimumStock ? (
                <span className="px-3 py-1 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs">
                  LOW STOCK
                </span>
              ) : (
                <span className="px-3 py-1 bg-emerald-600 text-white font-bold rounded-lg text-xs">
                  AVAILABLE
                </span>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Quantity to Issue */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Quantity to Issue <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max={currentAvailableStock}
                step="1"
                value={quantity}
                onChange={e => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder={`Max ${currentAvailableStock}`}
                required
                disabled={isOutOfStock}
                className={`w-full px-3 py-2 border rounded-lg text-sm font-bold focus:outline-none focus:ring-2 ${
                  isOverdraft
                    ? 'border-rose-500 bg-rose-50 text-rose-950 focus:ring-rose-500/20'
                    : 'border-slate-300 text-slate-900 focus:ring-rose-500/20 focus:border-rose-500'
                }`}
              />

              {/* Overdraft Warning Message */}
              {isOverdraft && (
                <div className="flex items-center gap-1.5 text-[11px] text-rose-600 font-bold mt-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Exceeds available stock ({currentAvailableStock})!</span>
                </div>
              )}

              {!isOverdraft && numQty > 0 && selectedItem && (
                <span className="text-[11px] text-slate-600 font-medium block mt-1">
                  Remaining stock will be: <strong>{currentAvailableStock - numQty} {selectedItem.unit}</strong>
                </span>
              )}
            </div>

            {/* Reason for Stock Out */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Stock-Out Reason / Purpose <span className="text-rose-500">*</span>
              </label>
              <select
                value={reason}
                onChange={e => setReason(e.target.value as StockOutReason)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white font-medium"
              >
                {STOCK_OUT_REASONS.map(r => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Reference Number */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Voucher / Dispatch Reference <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={referenceNumber}
                onChange={e => setReferenceNumber(e.target.value)}
                placeholder="e.g. DISP-2026-101"
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            {/* Transaction Date */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Issue Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={transactionDate}
                onChange={e => setTransactionDate(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Issue Authorization Notes / Destination
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Issued to Assembly Bay #2 for Job Order #991; Authorized by Shop Foreman."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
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
              disabled={isSubmitting || isOverdraft || isOutOfStock}
              className={`px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                isSubmitting || isOverdraft || isOutOfStock ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>{isSubmitting ? 'Issuing...' : 'Confirm Stock Issue'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
