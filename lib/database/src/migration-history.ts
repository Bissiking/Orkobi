/** Immutable checksums only: retired application SQL is archived, never executed by Core. */
export const retiredMigrationChecksums = {
  postgresql: {
    '0004_module_demo': '9316f62655c053e170a9bb758b0367f4938b307ad438fa4674efaadc3e04a744',
    '0011_business': 'c22901bb7ce4a08d676f067af6668afa424082fcc9911a42f6e1a1d6c7245703',
  },
  mysql: {
    '0004_module_demo': 'de27223fa8630e7d876d59a6952b9172a7d90a897bdba9809679f4796440256e',
    '0011_business': 'ae1a35ef0ff490188f94ab054e8791b962701bb748e03680f1f5ec7a9b0877e7',
  },
} as const;
export function validateMigrationHistory(
  rows: readonly { id: string; checksum: string; state?: string }[],
  expected: readonly { id: string; checksum: string }[],
  retired: Readonly<Record<string, string>>,
): number {
  let index = 0,
    previous = '';
  for (const row of rows) {
    if (row.id <= previous || (row.state !== undefined && row.state !== 'applied'))
      throw new Error('Migration history incompatible.');
    previous = row.id;
    if (expected[index]?.id === row.id && expected[index]?.checksum === row.checksum) {
      index++;
      continue;
    }
    if (retired[row.id] !== row.checksum || (expected[index] && expected[index]!.id < row.id))
      throw new Error('Migration history incompatible.');
  }
  return index;
}
