import React, { useState } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { UnitOfMeasurement } from '../../types/inventory';
import { X, PlusCircle, AlertCircle, Info } from 'lucide-react';

interface AddItemModalProps {
  isOpen: boolean;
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

export const AddItemModal: React.FC<AddItemModalProps> = ({ isOpen, onClose }) => {
  const { categories, addItem, checkSkuExists } = useInventory();

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.categoryId || '');
  const [unit, setUnit] = useState<UnitOfMeasurement>('pcs');
  const [description, setDescription] = useState('');
  const [purchasePrice, setPurchasePrice] = useState<number | ''>('');
  const [sellingPrice, setSellingPrice] = useState<number | ''>('');
  const [minimumStock, setMinimumStock] = useState<number | ''>(10);
  const [openingStock, setOpeningStock] = useState<number | ''>('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const skuCollision = sku.trim() ? checkSkuExists(sku) : false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!sku.trim()) {
      setErrorMessage('SKU / Item Code is required.');
      return;
    }
    if (skuCollision) {
      setErrorMessage(`SKU '${sku.trim().toUpperCase()}' is already taken. Please enter a unique SKU.`);
      return;
    }
    if (!name.trim()) {
      setErrorMessage('Item Name is required.');
      return;
    }
    if (purchasePrice === '' || Number(purchasePrice) < 0) {
      setErrorMessage('Valid purchase price (₹) is required.');
      return;
    }
    if (minimumStock === '' || Number(minimumStock) < 0) {
      setErrorMessage('Minimum safety stock level is required (cannot be negative).');
      return;
    }

    setIsSubmitting(true);
    const result = addItem({
      sku: sku.trim(),
      name: name.trim(),
      categoryId: categoryId || categories[0]?.categoryId,
      unit,
      description,
      purchasePrice: Number(purchasePrice),
      sellingPrice: sellingPrice !== '' ? Number(sellingPrice) : undefined,
      minimumStock: Number(minimumStock),
      openingStock: openingStock !== '' ? Number(openingStock) : 0,
    });
    setIsSubmitting(false);

    if (result.success) {
      // Reset form
      setSku('');
      setName('');
      setDescription('');
      setPurchasePrice('');
      setSellingPrice('');
      setOpeningStock('');
      onClose();
    } else {
      setErrorMessage(result.error || 'Failed to add item');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95">
        {/* Modal Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-base">Add New Inventory Item</h3>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Unique SKU */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Unique SKU / Item Code <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={sku}
                onChange={e => setSku(e.target.value.toUpperCase())}
                placeholder="e.g. FAS-BOLT-M12"
                required
                className={`w-full px-3 py-2 border rounded-lg uppercase font-mono font-bold focus:outline-none focus:ring-2 ${
                  skuCollision
                    ? 'border-rose-400 focus:ring-rose-500/20 bg-rose-50/50'
                    : 'border-slate-300 focus:ring-indigo-500/20 focus:border-indigo-500'
                }`}
              />
              {skuCollision && (
                <p className="text-[11px] text-rose-600 font-semibold mt-1">
                  SKU already exists! Must be unique.
                </p>
              )}
            </div>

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
              placeholder="e.g. High Tensile Hex Bolt M12 x 65mm"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Unit */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Unit of Measurement (UOM) <span className="text-rose-500">*</span>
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
                placeholder="10"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              <span className="text-[10px] text-slate-500">Alert triggers when stock &le; this level</span>
            </div>
          </div>

          {/* Pricing in INR */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Purchase Price (₹ Cost per {unit}) <span className="text-rose-500">*</span>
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
                  placeholder="0.00"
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

          {/* Explicit Opening Stock Entry (PRD Requirement) */}
          <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-xl">
            <div className="flex items-start gap-2 mb-1.5">
              <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <label className="block font-bold text-indigo-950">
                  Initial Opening Stock Balance (Optional)
                </label>
                <p className="text-[11px] text-indigo-800">
                  Per PRD specification, opening inventory must be recorded through an explicit ledger movement. Entering a quantity here will create an immutable <code className="font-mono bg-indigo-100 px-1 rounded">OPN-XXXX</code> transaction record.
                </p>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <input
                type="number"
                min="0"
                step="1"
                value={openingStock}
                onChange={e => setOpeningStock(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="0"
                className="w-36 px-3 py-1.5 border border-indigo-300 rounded-lg bg-white font-bold text-indigo-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <span className="text-xs font-semibold text-indigo-900">{unit}</span>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Description & Specifications (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Technical grade, dimensions, application notes..."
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
              disabled={isSubmitting || skuCollision}
              className={`px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-xs transition-colors cursor-pointer ${
                isSubmitting || skuCollision ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isSubmitting ? 'Saving Item...' : 'Save Inventory Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
