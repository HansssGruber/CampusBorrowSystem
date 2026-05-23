/**
 * Formats an ISO date string into a readable format.
 * e.g. "2024-01-15T10:30:00.000Z" → "Jan 15, 2024"
 */
export const formatDate = (isoString: string): string => {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};
