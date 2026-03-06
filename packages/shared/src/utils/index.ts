// Shared utilities

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export function formatReadingTime(minutes: number): string {
  if (minutes < 1) return 'น้อยกว่า 1 นาที';
  return `${Math.ceil(minutes)} นาที`;
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}
