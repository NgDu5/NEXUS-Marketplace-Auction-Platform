-- Prepares an EMPTY PostgreSQL server for the acceptance tests (CI service container or a scratch local server). Idempotent.
-- Roles: nexus_migrator owns the schema and runs Flyway; nexus_app is the low-privilege runtime role the application uses (the tests exercise exactly that boundary).
-- No password is set here: the CI service uses trust authentication on a throw-away container; a real server must set passwords outside the repository.
--   psql -h <host> -U postgres -v ON_ERROR_STOP=1 -f ci/setup-test-db.sql
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'nexus_migrator') THEN CREATE ROLE nexus_migrator LOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'nexus_app') THEN CREATE ROLE nexus_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS; END IF;
END $$;
SELECT 'CREATE DATABASE nexus_private_test OWNER nexus_migrator ENCODING ''UTF8'' TEMPLATE template0'
 WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'nexus_private_test') \gexec
REVOKE ALL ON DATABASE nexus_private_test FROM PUBLIC;
GRANT CONNECT ON DATABASE nexus_private_test TO nexus_app;
