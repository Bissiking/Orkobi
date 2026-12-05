/** Append-only extension of the initially tested 0012 registries. */
export const dataResolutionMigration = {
  id: '0013_data_resolution',
  sql: `
ALTER TABLE orkobi_data.connections ADD COLUMN server_version integer NOT NULL DEFAULT current_setting('server_version_num')::integer;
ALTER TABLE orkobi_data.connections ADD COLUMN adapter_revision text NOT NULL DEFAULT '1';
ALTER TABLE orkobi_data.connections ADD COLUMN matrix_revision text NOT NULL DEFAULT 'odp1-pg18-v1';
ALTER TABLE orkobi_data.bindings ADD COLUMN revision integer NOT NULL DEFAULT 1;
UPDATE orkobi_data.connections SET revision=revision+1;
`,
} as const;
