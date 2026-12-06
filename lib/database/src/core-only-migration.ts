/** Quarantine installed legacy code and permissions; never delete application data. */
export const coreOnlyMigration = {
  id: '0014_core_only',
  sql: `
ALTER TABLE orkobi_core.modules ADD COLUMN retired boolean NOT NULL DEFAULT false;
ALTER TABLE orkobi_data.modules ADD COLUMN retired boolean NOT NULL DEFAULT false;
UPDATE orkobi_core.modules SET enabled=false,retired=true;
UPDATE orkobi_data.modules SET enabled=false,retired=true;
UPDATE orkobi_core.organization_modules SET enabled=false;
UPDATE orkobi_core.plugins SET installed=false;
UPDATE orkobi_core.jobs SET status='suspended' WHERE status NOT IN ('succeeded','cancelled','failed','suspended');
UPDATE orkobi_core.roles SET permissions=ARRAY(SELECT p FROM unnest(permissions) p WHERE p IN ('organization:read','organization:write','members:read','members:write','roles:write','audit:read','modules:read','modules:write'));
UPDATE orkobi_data.activations SET enabled=false;
UPDATE orkobi_data.grants SET resources='[]'::jsonb;
DO $$ BEGIN
 IF to_regnamespace('orkobi_demo') IS NOT NULL THEN REVOKE ALL ON ALL TABLES IN SCHEMA orkobi_demo FROM orkobi_app; REVOKE ALL ON SCHEMA orkobi_demo FROM orkobi_app; END IF;
 IF to_regnamespace('orkobi_business') IS NOT NULL THEN REVOKE ALL ON ALL TABLES IN SCHEMA orkobi_business FROM orkobi_app; REVOKE ALL ON SCHEMA orkobi_business FROM orkobi_app; END IF;
 REVOKE ALL ON ALL TABLES IN SCHEMA orkobi_resources FROM orkobi_app;
END $$;
`,
} as const;
