export const formatKES = (amount, options = {}) => {
  const {
    format = 'KES',  // 'KES' or 'symbol'
    decimals = 0,
    compact = false,
  } = options;

  const formatter = new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    notation: compact ? 'compact' : 'standard',
  });

  const formatted = formatter.format(amount);
  return format === 'symbol' ? formatted : formatted.replace('KES', 'KES ');
};

export const parseKES = (amount) => {
  if (typeof amount === 'string') {
    return parseInt(amount.replace(/[^0-9.-]/g, ''));
  }
  return amount;
};

export const formatCompactKES = (amount) => {
  return formatKES(amount, { compact: true });
};

export const formatBudget = (amount) => {
  return formatKES(amount, { decimals: 2 });
}; 