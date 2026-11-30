-- A shipment the carrier refused can be tried again, and the carrier's own words are kept so the seller can read why.
ALTER TABLE shipments ADD COLUMN failure_reason text CHECK (failure_reason IS NULL OR length(failure_reason) <= 300);

-- request_hash identifies one attempt. It may change only when a refused attempt (FAILED, never handed over) is replaced by a new one (INITIATED).
-- The carrier reference never changes, so a carrier that did receive the first attempt still sees the same order and cannot be given a second one.
CREATE OR REPLACE FUNCTION freeze_shipments() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.order_id,NEW.carrier_code,NEW.provider_mode,NEW.request_reference,NEW.created_at) IS DISTINCT FROM ROW(OLD.id,OLD.order_id,OLD.carrier_code,OLD.provider_mode,OLD.request_reference,OLD.created_at)
    OR (NEW.request_hash IS DISTINCT FROM OLD.request_hash AND NOT (OLD.request_status='FAILED' AND NEW.request_status='INITIATED' AND OLD.delivery_status='AWAITING_HANDOFF'))
 THEN RAISE EXCEPTION 'shipments identity/snapshot immutable'; END IF;
 RETURN NEW;
END $$;

-- The sample buyers and sellers were given a ward that no longer exists (the old Bến Nghé). The GHN carrier cannot deliver to it, and an auction order uses the default address as it is.
-- Only the sample rows, and only while they still hold exactly the original ward and the original made-up street: nothing a person typed or edited is touched.
UPDATE delivery_addresses SET ward_code='26740', street_line=replace(street_line, ' giả ', ' mẫu ')
WHERE user_id IN (md5('u:seller-a')::uuid, md5('u:seller-b')::uuid, md5('u:buyer-a')::uuid, md5('u:buyer-b')::uuid)
  AND province_code='HCM' AND ward_code='HCM-001' AND street_line LIKE 'Địa chỉ % giả %'
  AND EXISTS (SELECT 1 FROM admin_wards WHERE code='26740' AND province_code='HCM' AND listed);
