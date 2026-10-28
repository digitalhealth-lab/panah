export const toPersianDigits = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined) return '';
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(value).replace(/[0-9]/g, (digit) => persianDigits[parseInt(digit, 10)]);
};

export const formatPrice = (price: number | string | null | undefined): string => {
  if (price === null || price === undefined) return '';
  const num = typeof price === 'string' ? parseFloat(price) : price;
  if (isNaN(num)) return toPersianDigits(price);
  return toPersianDigits(new Intl.NumberFormat('en-US').format(num));
};

