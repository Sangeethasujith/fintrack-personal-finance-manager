import * as transactionRepository from './transactions.repository.js';

interface ExportFilters {
  startDate?: string;
  endDate?: string;
}

function escapeCsv(value: unknown): string {
  let text = value === null || value === undefined
    ? ''
    : String(value);

  // Prevent spreadsheet formula injection.
  if (/^[\s]*[=+\-@]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export const exportTransactions = async (
  userId: number,
  filters: ExportFilters
) => {
  const { startDate, endDate } = filters;

  const parsedStart = startDate
    ? new Date(`${startDate}T00:00:00.000Z`)
    : undefined;

  const parsedEnd = endDate
    ? new Date(`${endDate}T00:00:00.000Z`)
    : undefined;

  if (
    (parsedStart && Number.isNaN(parsedStart.getTime())) ||
    (parsedEnd && Number.isNaN(parsedEnd.getTime()))
  ) {
    throw new Error('INVALID_DATE');
  }

  if (parsedStart && parsedEnd && parsedStart > parsedEnd) {
    throw new Error('INVALID_DATE_RANGE');
  }

  if (parsedEnd) {
    parsedEnd.setUTCDate(parsedEnd.getUTCDate() + 1);
  }

  const transactions = await transactionRepository.exportTransactions(
    userId,
    parsedStart,
    parsedEnd
  );

  const headers = [
    'Date',
    'Type',
    'Category',
    'Description',
    'Amount',
    'Payment Method'
  ];

  const rows = transactions.map(transaction => [
    transaction.transactionDate.toISOString().slice(0, 10),
    transaction.type,
    transaction.category.name,
    transaction.description,
    transaction.amount.toString(),
    transaction.paymentMethod
  ]);

  return [
    headers.map(escapeCsv).join(','),
    ...rows.map(row => row.map(escapeCsv).join(','))
  ].join('\r\n');
};