const dateFormat = new Intl.DateTimeFormat('pl-PL', { dateStyle: 'long' });

/** Formats a timestamp from the API, e.g. "31 grudnia 2026" */
export const formatDate = (timestamp: string) => dateFormat.format(new Date(timestamp));
