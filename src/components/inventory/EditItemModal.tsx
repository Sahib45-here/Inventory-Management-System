import React, { useState, useEffect } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { InventoryItem, UnitOfMeasurement } from '../../types/inventory';
import { X, Edit3, AlertCircle, Lock } from 'lucide-react';

interface EditItemModalProps {
  isOpen: boolean;
  item: InventoryItem | null;
  onClose: () => void;
}

const COMMON_UNITS: { value: UnitOfMeasurement; label: string }[] = [
  { value: 'pcs', label: 'Pieces (pcs)' },
  { value: 'box', label: 'Boxes (box)' },
  { value: 'kg', label: 'Kilograms (kg)' },
  { value: 'ltr', label: 'Litres (ltr)' },
  { value: 'mtr', label: 'Metres (mtr)' },
  { value: 'pkt', label: 'Packets (pkt)' },
  { value: 'roll', label: 'Rolls (roll)' },
  { value: 'set', label: 'Sets (set)' },
];

export const EditItemModal: React.FC<EditItemModalProps> = ({ isOpen, item, onClose }) => {
  const { categories, updateItem } = useInventory();

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [unit, setUnit] = useState<UnitOfMeasurement>('pcs');
  const [description, setDescription] = useState('');
  const [purchasePrice, setPurchasePrice] = useState<number | ''>('');
  const [sellingPrice, setSellingPrice] = useState<number | ''>('');
  const [minimumStock, setMinimumStock] = useState<number | ''>('');
  const [active, setActive] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (item) {
      setName(item.name);
      setCategoryId(item.categoryId);
      setUnit(item.unit);
      setDescription(item.description || '');
      setPurchasePrice(item.purchasePrice);
      setSellingPrice(item.sellingPrice ?? '');
      setMinimumStock(item.minimumStock);
      setActive(item.active);
      setErrorMessage('');
    }
  }, [item]);

  if (!isOpen || !item) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name.trim()) {
      setErrorMessage('Item Name is required.');
      return;
    }
    if (purchasePrice === '' || Number(purchasePrice) < 0) {
      setErrorMessage('Valid purchase price (₹) is required.');
      return;
    }
    if (minimumStock === '' || Number(minimumStock) < 0) {
      setErrorMessage('Minimum safety stock level cannot be negative.');
      return;
    }

    setIsSubmitting(true);
    const result = updateItem({
      itemId: item.itemId,
      name: name.trim(),
      categoryId: categoryId || item.categoryId,
      unit,
      description,
      purchasePrice: Number(purchasePrice),
      sellingPrice: sellingPrice !== '' ? Number(sellingPrice) : undefined,
      minimumStock: Number(minimumStock),
      active,
    });
    setIsSubmitting(false);

    if (result.success) {
      onClose();
    } else {
      setErrorMessage(result.error || 'Failed to update item');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95">
        {/* Modal Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Edit3 className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-bold text-base">Edit Item Specifications</h3>
              <p className="text-xs text-slate-400 font-mono">SKU: {item.sku}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[calc(85vh-120px)] overflow-y-auto text-xs">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Locked Stock Information Banner (PRD Non-Negotiable Rule) */}
          <div className="p-3 bg-slate-100 border border-slate-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-500 shrink-0" />
              <div>
                <span className="font-semibold text-slate-800">Current Available Stock:</span>
                <span className="font-bold text-slate-900 ml-1.5 text-sm">{item.currentStock} {item.unit}</span>
              </div>
            </div>
            <span className="text-[11px] text-slate-500 italic">
              Protected — Stock changes only via ledger transactions.
            </span>
          </div>

          {/* Item Name */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Item Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={categoryId}
                onChange={e => setCategoryId(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
              >
                {categories.map(c => (
                  <option key={c.categoryId} value={c.categoryId}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Unit */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Unit of Measurement <span className="text-rose-500">*</span>
              </label>
              <select
                value={unit}
                onChange={e => setUnit(e.target.value as UnitOfMeasurement)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
              >
                {COMMON_UNITS.map(u => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pricing in INR */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Purchase Price (₹ Unit Cost) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={purchasePrice}
                  onChange={e => setPurchasePrice(e.target.value === '' ? '' : Number(e.target.value))}
                  required
                  className="w-full pl-7 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Selling Price (₹ Optional)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={sellingPrice}
                  onChange={e => setSellingPrice(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="Optional"
                  className="w-full pl-7 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Minimum Safety Stock */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Minimum Stock Level (Alert Threshold) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={minimumStock}
                onChange={e => setMinimumStock(e.target.value === '' ? '' : Number(e.target.value))}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Active Status */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Catalog Status
              </label>
              <select
                value={active ? 'true' : 'false'}
                onChange={e => setActive(e.target.value === 'true')}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
              >
                <option value="true">Active (Available for transactions)</option>
                <option value="false">Inactive / Deactivated</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Description & Specifications
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          {/* Modal Actions */}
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
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              {isSubmitting ? 'Saving Changes...' : 'Save Modifications'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
