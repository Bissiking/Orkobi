/** Technical registries only. Business resources are created by module-owned migrations. */
export const dataMigration = {
  id: '0012_data_platform',
  sql: `
CREATE SCHEMA orkobi_data;
CREATE SCHEMA orkobi_resources;
CREATE TABLE orkobi_data.policy_epoch(singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),revision bigint NOT NULL DEFAULT 1);
INSERT INTO orkobi_data.policy_epoch(singleton) VALUES(true);
CREATE TABLE orkobi_data.connections(id text PRIMARY KEY,engine text NOT NULL,adapter text NOT NULL,config_ref text NOT NULL,enabled boolean NOT NULL DEFAULT true,revision integer NOT NULL DEFAULT 1);
INSERT INTO orkobi_data.connections(id,engine,adapter,config_ref) VALUES('primary','postgresql','postgres-jsonb-odp1','core');
CREATE TABLE orkobi_data.modules(id text PRIMARY KEY,artifact jsonb NOT NULL,digest char(64) NOT NULL,enabled boolean NOT NULL DEFAULT false,installed_by uuid NOT NULL REFERENCES orkobi_core.users(id),installed_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE orkobi_data.bindings(module_id text NOT NULL REFERENCES orkobi_data.modules(id),resource_id text NOT NULL,connection_id text NOT NULL REFERENCES orkobi_data.connections(id),physical_name text NOT NULL,structure_version integer NOT NULL DEFAULT 0,state text NOT NULL DEFAULT 'planned' CHECK(state IN ('planned','applied')),PRIMARY KEY(module_id,resource_id),UNIQUE(connection_id,physical_name));
CREATE TABLE orkobi_data.migrations(module_id text NOT NULL,resource_id text NOT NULL,version integer NOT NULL,checksum char(64) NOT NULL,applied_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(module_id,resource_id,version),FOREIGN KEY(module_id,resource_id) REFERENCES orkobi_data.bindings(module_id,resource_id));
CREATE TABLE orkobi_data.activations(module_id text NOT NULL REFERENCES orkobi_data.modules(id),organization_id uuid NOT NULL REFERENCES orkobi_core.organizations(id),enabled boolean NOT NULL,PRIMARY KEY(module_id,organization_id));
CREATE TABLE orkobi_data.grants(module_id text NOT NULL REFERENCES orkobi_data.modules(id),organization_id uuid NOT NULL,role_id uuid NOT NULL,resources jsonb NOT NULL,PRIMARY KEY(module_id,organization_id,role_id),FOREIGN KEY(organization_id,role_id) REFERENCES orkobi_core.roles(organization_id,id));
CREATE TABLE orkobi_data.operations(module_id text NOT NULL,organization_id uuid NOT NULL,actor_id uuid NOT NULL,operation_key uuid NOT NULL,request_hash char(64) NOT NULL,result jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(module_id,organization_id,actor_id,operation_key));
CREATE TABLE orkobi_data.audit(id uuid PRIMARY KEY,actor_id uuid NOT NULL,organization_id uuid NOT NULL,module_id text NOT NULL,event text NOT NULL CHECK(event IN ('success','denied','failed')),reason text,created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX data_audit_scope ON orkobi_data.audit(organization_id,module_id,created_at);
CREATE FUNCTION orkobi_data.bump_policy() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$ BEGIN UPDATE orkobi_data.policy_epoch SET revision=revision+1 WHERE singleton=true; RETURN NULL; END $$;
REVOKE ALL ON FUNCTION orkobi_data.bump_policy() FROM PUBLIC;
CREATE FUNCTION orkobi_data.admission_epoch() RETURNS bigint LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog AS $$ SELECT revision FROM orkobi_data.policy_epoch WHERE singleton=true FOR SHARE $$;
REVOKE ALL ON FUNCTION orkobi_data.admission_epoch() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION orkobi_data.admission_epoch() TO orkobi_app;
${['users', 'organizations', 'roles', 'memberships'].map((table) => `CREATE TRIGGER data_policy_epoch AFTER INSERT OR UPDATE OR DELETE ON orkobi_core.${table} FOR EACH STATEMENT EXECUTE FUNCTION orkobi_data.bump_policy();`).join('\n')}
${['modules', 'bindings', 'connections', 'activations', 'grants'].map((table) => `CREATE TRIGGER data_policy_epoch AFTER INSERT OR UPDATE OR DELETE ON orkobi_data.${table} FOR EACH STATEMENT EXECUTE FUNCTION orkobi_data.bump_policy();`).join('\n')}
GRANT USAGE ON SCHEMA orkobi_data,orkobi_resources TO orkobi_app;
GRANT SELECT ON ALL TABLES IN SCHEMA orkobi_data TO orkobi_app;
GRANT INSERT,UPDATE ON orkobi_data.modules,orkobi_data.activations,orkobi_data.grants TO orkobi_app;
GRANT INSERT ON orkobi_data.bindings,orkobi_data.operations,orkobi_data.audit TO orkobi_app;
`,
} as const;
