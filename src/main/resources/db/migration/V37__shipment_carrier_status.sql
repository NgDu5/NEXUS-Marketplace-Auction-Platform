-- The carrier's own status word for a shipment (GHN: ready_to_pick, picking, picked, storing, transporting, delivering, delivered, delivery_fail ...), shown to buyer and seller next to the four delivery steps.
ALTER TABLE shipments ADD COLUMN carrier_status text;
