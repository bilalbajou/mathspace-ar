/** 1 becomes "01". Used for the editorial module numbering. */
export function padIndex(index: number): string {
  return index.toString().padStart(2, '0');
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
