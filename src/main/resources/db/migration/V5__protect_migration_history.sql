-- Flyway history is not writable by the runtime account.
REVOKE ALL ON TABLE public.flyway_schema_history FROM nexus_app;
