export const formatYen = (amount: number): string =>
  `¥${amount.toLocaleString('ja-JP')}`;

export const formatDate = (date: string | Date): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
};

export const formatPoints = (points: number): string =>
  `${points.toLocaleString('ja-JP')} pt`;
