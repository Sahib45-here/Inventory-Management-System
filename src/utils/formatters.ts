import { StockStatus } from '../types/inventory';

export const formatINR = (amount: number | undefined | null): string => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (dateStr: string | undefined): string => {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

export const formatDateTime = (isoStr: string | undefined): string => {
  if (!isoStr) return 'N/A';
  try {
    const d = new Date(isoStr);
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoStr;
  }
};

export const getStockStatusBadge = (status: StockStatus) => {
  switch (status) {
    case 'out_of_stock':
      return {
        label: 'Out of Stock',
        bg: 'bg-rose-100 text-rose-800 border-rose-300',
        dot: 'bg-rose-600',
        textColor: 'text-rose-600',
      };
    case 'low_stock':
      return {
        label: 'Low Stock',
        bg: 'bg-amber-100 text-amber-800 border-amber-300',
        dot: 'bg-amber-600',
        textColor: 'text-amber-600',
      };
    case 'healthy':
    default:
      return {
        label: 'Healthy Stock',
        bg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        dot: 'bg-emerald-600',
        textColor: 'text-emerald-600',
      };
  }
};
