export function isMissingColumnError(message: string, column?: string): boolean {
  const normalized = message.toLowerCase();
  const mentionsColumn = column ? normalized.includes(column.toLowerCase()) : true;
  return (
    mentionsColumn &&
    (normalized.includes('could not find') ||
      normalized.includes('does not exist') ||
      normalized.includes('schema cache'))
  );
}
