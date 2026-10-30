-- Prompt requires Seller to create their own shipment; backend still enforces ownership.
INSERT INTO role_permissions(role_id,permission_id) SELECT r.id,p.id FROM roles r CROSS JOIN permissions p WHERE r.code='SELLER' AND p.code='SHIPPING.CREATE_SHIPMENT' ON CONFLICT DO NOTHING;
