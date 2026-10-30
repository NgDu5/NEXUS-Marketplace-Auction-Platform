-- Run as migration owner after DBA provisions nexus_app credentials separately.
-- Only backend uses this role. Never frontend; never a per-Buyer DB account.
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='nexus_app') THEN
  RAISE EXCEPTION 'Provision non-superuser, non-owner backend role nexus_app first';
 END IF;
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='nexus_app' AND (rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole)) THEN
  RAISE EXCEPTION 'nexus_app must not have database/role administration privileges';
 END IF;
 IF EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace JOIN pg_roles r ON r.oid=c.relowner
   WHERE r.rolname='nexus_app' AND n.nspname='public') THEN
  RAISE EXCEPTION 'nexus_app must not own schema objects';
 END IF;
END $$;
GRANT USAGE ON SCHEMA public TO nexus_app;
GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA public TO nexus_app;
GRANT EXECUTE ON FUNCTION public.user_has_permission(uuid,text),
 public.apply_inventory_movement(uuid,text,integer,text,text,uuid,uuid,text),
 public.assert_product(uuid), public.assert_order(uuid), public.assert_auction(uuid),
 public.place_bid(uuid,uuid,bigint,text,text), public.issue_invoice(uuid),
 public.apply_shipment_event(uuid,text,text,timestamptz) TO nexus_app;
