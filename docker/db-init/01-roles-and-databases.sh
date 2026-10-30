#!/bin/sh
set -eu

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres \
  -v mig_pw="$NEXUS_MIGRATION_PASSWORD" -v app_pw="$NEXUS_APP_PASSWORD" <<'SQL'
CREATE ROLE nexus_migrator LOGIN PASSWORD :'mig_pw';
CREATE ROLE nexus_app LOGIN PASSWORD :'app_pw' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
CREATE DATABASE nexus OWNER nexus_migrator ENCODING 'UTF8' TEMPLATE template0;
CREATE DATABASE nexus_private_test OWNER nexus_migrator ENCODING 'UTF8' TEMPLATE template0;
REVOKE ALL ON DATABASE nexus FROM PUBLIC;
REVOKE ALL ON DATABASE nexus_private_test FROM PUBLIC;
GRANT CONNECT ON DATABASE nexus TO nexus_app;
GRANT CONNECT ON DATABASE nexus_private_test TO nexus_app;
SQL
