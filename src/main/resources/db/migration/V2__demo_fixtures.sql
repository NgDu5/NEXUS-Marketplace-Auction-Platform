-- FAKE DATA ONLY. Run once in a fresh demo/test DB AFTER schema.sql.
-- Login hashes intentionally disabled; no real password/token/provider secret.

INSERT INTO roles(id,code,name) VALUES
(md5('role:BUYER')::uuid,'BUYER','Buyer'),
(md5('role:SELLER')::uuid,'SELLER','Seller'),
(md5('role:SUPPORT')::uuid,'SUPPORT','Support'),
(md5('role:ADMIN')::uuid,'ADMIN','Admin');
INSERT INTO permissions(id,code,description) VALUES
(md5('permission:PROFILE.VIEW')::uuid,'PROFILE.VIEW','Own profile'),
(md5('permission:PROFILE.UPDATE')::uuid,'PROFILE.UPDATE','Own profile edit'),
(md5('permission:USER.VIEW')::uuid,'USER.VIEW','Support user lookup'),
(md5('permission:USER.LIST')::uuid,'USER.LIST','Support user list'),
(md5('permission:USER.UPDATE')::uuid,'USER.UPDATE','Allowed user profile fields'),
(md5('permission:USER.ASSIGN_ROLE')::uuid,'USER.ASSIGN_ROLE','Admin assigns/revokes roles'),
(md5('permission:ROLE.CREATE')::uuid,'ROLE.CREATE','Create role'),
(md5('permission:ROLE.UPDATE')::uuid,'ROLE.UPDATE','Edit role grants'),
(md5('permission:ROLE.DELETE')::uuid,'ROLE.DELETE','Delete eligible role'),
(md5('permission:ROLE.VIEW')::uuid,'ROLE.VIEW','View role'),
(md5('permission:ROLE.LIST')::uuid,'ROLE.LIST','List roles'),
(md5('permission:PRODUCT.CREATE')::uuid,'PRODUCT.CREATE','Create own product'),
(md5('permission:PRODUCT.UPDATE')::uuid,'PRODUCT.UPDATE','Edit own product'),
(md5('permission:PRODUCT.VIEW')::uuid,'PRODUCT.VIEW','View products'),
(md5('permission:PRODUCT.LIST')::uuid,'PRODUCT.LIST','List products'),
(md5('permission:CATEGORY.MANAGE')::uuid,'CATEGORY.MANAGE','Admin categories'),
(md5('permission:INVENTORY.ADJUST')::uuid,'INVENTORY.ADJUST','Own stock adjustment'),
(md5('permission:ORDER.PREPARE')::uuid,'ORDER.PREPARE','Seller prepares own paid order'),
(md5('permission:CART.MANAGE')::uuid,'CART.MANAGE','Own cart'),
(md5('permission:CHECKOUT.START')::uuid,'CHECKOUT.START','Own checkout'),
(md5('permission:ORDER.VIEW')::uuid,'ORDER.VIEW','View authorized order'),
(md5('permission:ORDER.LIST')::uuid,'ORDER.LIST','List authorized orders'),
(md5('permission:ORDER.CANCEL')::uuid,'ORDER.CANCEL','Cancel eligible unpaid order'),
(md5('permission:PAYMENT.START')::uuid,'PAYMENT.START','Own payment'),
(md5('permission:PAYMENT.REVIEW')::uuid,'PAYMENT.REVIEW','Operational payment review, no fabricated provider result'),
(md5('permission:AUCTION.CREATE')::uuid,'AUCTION.CREATE','Create own auction'),
(md5('permission:AUCTION.UPDATE')::uuid,'AUCTION.UPDATE','Edit own eligible auction'),
(md5('permission:AUCTION.VIEW')::uuid,'AUCTION.VIEW','View auction'),
(md5('permission:AUCTION.LIST')::uuid,'AUCTION.LIST','List auctions'),
(md5('permission:AUCTION.BID')::uuid,'AUCTION.BID','Bid on others products'),
(md5('permission:AUCTION.VIEW_BID_HISTORY')::uuid,'AUCTION.VIEW_BID_HISTORY','View bids'),
(md5('permission:SHIPPING.QUOTE')::uuid,'SHIPPING.QUOTE','Get fee quote'),
(md5('permission:SHIPPING.CREATE_SHIPMENT')::uuid,'SHIPPING.CREATE_SHIPMENT','Create eligible shipment'),
(md5('permission:SHIPPING.VIEW_SHIPMENT')::uuid,'SHIPPING.VIEW_SHIPMENT','View authorized shipment'),
(md5('permission:SHIPPING.UPDATE_STATUS')::uuid,'SHIPPING.UPDATE_STATUS','Trigger verified reconciliation'),
(md5('permission:INVOICE.VIEW')::uuid,'INVOICE.VIEW','View authorized transaction receipt'),
(md5('permission:EVENT_LOG.VIEW')::uuid,'EVENT_LOG.VIEW','Redacted operational history'),
(md5('permission:AUDIT_LOG.VIEW')::uuid,'AUDIT_LOG.VIEW','Admin audit view');
INSERT INTO role_permissions(role_id,permission_id) VALUES
(md5('role:BUYER')::uuid,md5('permission:AUCTION.BID')::uuid),
(md5('role:BUYER')::uuid,md5('permission:AUCTION.LIST')::uuid),
(md5('role:BUYER')::uuid,md5('permission:AUCTION.VIEW')::uuid),
(md5('role:BUYER')::uuid,md5('permission:AUCTION.VIEW_BID_HISTORY')::uuid),
(md5('role:BUYER')::uuid,md5('permission:CART.MANAGE')::uuid),
(md5('role:BUYER')::uuid,md5('permission:CHECKOUT.START')::uuid),
(md5('role:BUYER')::uuid,md5('permission:INVOICE.VIEW')::uuid),
(md5('role:BUYER')::uuid,md5('permission:ORDER.CANCEL')::uuid),
(md5('role:BUYER')::uuid,md5('permission:ORDER.LIST')::uuid),
(md5('role:BUYER')::uuid,md5('permission:ORDER.VIEW')::uuid),
(md5('role:BUYER')::uuid,md5('permission:PAYMENT.START')::uuid),
(md5('role:BUYER')::uuid,md5('permission:PRODUCT.LIST')::uuid),
(md5('role:BUYER')::uuid,md5('permission:PRODUCT.VIEW')::uuid),
(md5('role:BUYER')::uuid,md5('permission:PROFILE.UPDATE')::uuid),
(md5('role:BUYER')::uuid,md5('permission:PROFILE.VIEW')::uuid),
(md5('role:BUYER')::uuid,md5('permission:SHIPPING.QUOTE')::uuid),
(md5('role:BUYER')::uuid,md5('permission:SHIPPING.VIEW_SHIPMENT')::uuid),
(md5('role:SELLER')::uuid,md5('permission:AUCTION.CREATE')::uuid),
(md5('role:SELLER')::uuid,md5('permission:AUCTION.LIST')::uuid),
(md5('role:SELLER')::uuid,md5('permission:AUCTION.UPDATE')::uuid),
(md5('role:SELLER')::uuid,md5('permission:AUCTION.VIEW')::uuid),
(md5('role:SELLER')::uuid,md5('permission:AUCTION.VIEW_BID_HISTORY')::uuid),
(md5('role:SELLER')::uuid,md5('permission:INVENTORY.ADJUST')::uuid),
(md5('role:SELLER')::uuid,md5('permission:INVOICE.VIEW')::uuid),
(md5('role:SELLER')::uuid,md5('permission:ORDER.LIST')::uuid),
(md5('role:SELLER')::uuid,md5('permission:ORDER.PREPARE')::uuid),
(md5('role:SELLER')::uuid,md5('permission:ORDER.VIEW')::uuid),
(md5('role:SELLER')::uuid,md5('permission:PRODUCT.CREATE')::uuid),
(md5('role:SELLER')::uuid,md5('permission:PRODUCT.LIST')::uuid),
(md5('role:SELLER')::uuid,md5('permission:PRODUCT.UPDATE')::uuid),
(md5('role:SELLER')::uuid,md5('permission:PRODUCT.VIEW')::uuid),
(md5('role:SELLER')::uuid,md5('permission:PROFILE.UPDATE')::uuid),
(md5('role:SELLER')::uuid,md5('permission:PROFILE.VIEW')::uuid),
(md5('role:SELLER')::uuid,md5('permission:SHIPPING.QUOTE')::uuid),
(md5('role:SELLER')::uuid,md5('permission:SHIPPING.VIEW_SHIPMENT')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:AUCTION.LIST')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:AUCTION.VIEW')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:AUCTION.VIEW_BID_HISTORY')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:EVENT_LOG.VIEW')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:INVOICE.VIEW')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:ORDER.CANCEL')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:ORDER.LIST')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:ORDER.VIEW')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:PAYMENT.REVIEW')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:PRODUCT.LIST')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:PRODUCT.VIEW')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:PROFILE.UPDATE')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:PROFILE.VIEW')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:ROLE.LIST')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:ROLE.VIEW')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:SHIPPING.CREATE_SHIPMENT')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:SHIPPING.QUOTE')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:SHIPPING.UPDATE_STATUS')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:SHIPPING.VIEW_SHIPMENT')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:USER.LIST')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:USER.UPDATE')::uuid),
(md5('role:SUPPORT')::uuid,md5('permission:USER.VIEW')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:AUCTION.CREATE')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:AUCTION.LIST')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:AUCTION.UPDATE')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:AUCTION.VIEW')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:AUCTION.VIEW_BID_HISTORY')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:AUDIT_LOG.VIEW')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:CATEGORY.MANAGE')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:EVENT_LOG.VIEW')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:INVENTORY.ADJUST')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:INVOICE.VIEW')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:ORDER.CANCEL')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:ORDER.LIST')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:ORDER.PREPARE')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:ORDER.VIEW')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:PAYMENT.REVIEW')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:PRODUCT.CREATE')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:PRODUCT.LIST')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:PRODUCT.UPDATE')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:PRODUCT.VIEW')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:PROFILE.UPDATE')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:PROFILE.VIEW')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:ROLE.CREATE')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:ROLE.DELETE')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:ROLE.LIST')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:ROLE.UPDATE')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:ROLE.VIEW')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:SHIPPING.CREATE_SHIPMENT')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:SHIPPING.QUOTE')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:SHIPPING.UPDATE_STATUS')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:SHIPPING.VIEW_SHIPMENT')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:USER.ASSIGN_ROLE')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:USER.LIST')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:USER.UPDATE')::uuid),
(md5('role:ADMIN')::uuid,md5('permission:USER.VIEW')::uuid);
INSERT INTO users(id,email,full_name,phone,delivery_address,password_hash,status) VALUES
(md5('u:admin')::uuid,'admin@nexus-demo.invalid','Demo Admin','0900000000',NULL,'!DEMO_LOGIN_DISABLED!','ACTIVE'),
(md5('u:support')::uuid,'support@nexus-demo.invalid','Demo Support','0900000005',NULL,'!DEMO_LOGIN_DISABLED!','ACTIVE'),
(md5('u:seller-a')::uuid,'seller-a@nexus-demo.invalid','Demo Seller A','0900000001','Địa chỉ nhận giả A, Việt Nam','!DEMO_LOGIN_DISABLED!','ACTIVE'),
(md5('u:seller-b')::uuid,'seller-b@nexus-demo.invalid','Demo Seller B','0900000002','Địa chỉ nhận giả B, Việt Nam','!DEMO_LOGIN_DISABLED!','ACTIVE'),
(md5('u:buyer-a')::uuid,'buyer-a@nexus-demo.invalid','Demo Buyer A','0900000003','Địa chỉ giao giả C, Việt Nam','!DEMO_LOGIN_DISABLED!','ACTIVE'),
(md5('u:buyer-b')::uuid,'buyer-b@nexus-demo.invalid','Demo Buyer B','0900000004','Địa chỉ giao giả D, Việt Nam','!DEMO_LOGIN_DISABLED!','ACTIVE');
INSERT INTO user_roles(user_id,role_id,assigned_by) VALUES
(md5('u:admin')::uuid,md5('role:ADMIN')::uuid,md5('u:admin')::uuid),
(md5('u:support')::uuid,md5('role:SUPPORT')::uuid,md5('u:admin')::uuid),
(md5('u:seller-a')::uuid,md5('role:SELLER')::uuid,md5('u:admin')::uuid),
(md5('u:seller-a')::uuid,md5('role:BUYER')::uuid,md5('u:admin')::uuid),
(md5('u:seller-b')::uuid,md5('role:SELLER')::uuid,md5('u:admin')::uuid),
(md5('u:seller-b')::uuid,md5('role:BUYER')::uuid,md5('u:admin')::uuid),
(md5('u:buyer-a')::uuid,md5('role:BUYER')::uuid,md5('u:admin')::uuid),
(md5('u:buyer-b')::uuid,md5('role:BUYER')::uuid,md5('u:admin')::uuid);
INSERT INTO user_addresses(id,user_id,label,contact_name,contact_phone,address_line,is_default) VALUES
(md5('address:seller-a')::uuid,md5('u:seller-a')::uuid,'Pickup A','Demo Pickup A','0900000001','Địa điểm lấy hàng giả A, Việt Nam',true),
(md5('address:seller-a-alt')::uuid,md5('u:seller-a')::uuid,'Pickup A alternate','Demo Pickup A2','0900000001','Địa điểm lấy hàng giả A2, Việt Nam',false),
(md5('address:seller-b')::uuid,md5('u:seller-b')::uuid,'Pickup B','Demo Pickup B','0900000002','Địa điểm lấy hàng giả B, Việt Nam',true);
INSERT INTO auth_sessions(id,user_id,refresh_token_hash,issued_at,last_seen_at,expires_at)
VALUES(md5('session:buyer-b')::uuid,md5('u:buyer-b')::uuid,repeat('1',64),clock_timestamp()-interval '1 hour',clock_timestamp(),clock_timestamp()+interval '1 day');
INSERT INTO categories(id,code,name,status) VALUES(md5('category:devices')::uuid,'DEVICES','Thiết bị demo','ACTIVE');
INSERT INTO products(id,seller_id,category_id,sku_code,title,description,condition,price_amount,main_image_ref,fixed_sale_enabled,auction_enabled,status) VALUES
(md5('p:mouse')::uuid,md5('u:seller-a')::uuid,md5('category:devices')::uuid,'MOUSE-01','Chuột demo','Mô tả chuột giả','NEW',200000,'demo/mouse.png',true,true,'ACTIVE'),
(md5('p:keyboard')::uuid,md5('u:seller-a')::uuid,md5('category:devices')::uuid,'KEYBOARD-01','Bàn phím demo','Mô tả bàn phím giả','NEW',500000,'demo/keyboard.png',true,true,'ACTIVE'),
(md5('p:auction')::uuid,md5('u:seller-b')::uuid,md5('category:devices')::uuid,'AUCTION-01','Hàng đấu giá demo','Hàng giả phục vụ kiểm thử','USED',700000,'demo/auction.png',true,true,'ACTIVE'),
(md5('p:last')::uuid,md5('u:seller-a')::uuid,md5('category:devices')::uuid,'LAST-01','Hàng cuối demo','Hàng giả cho test concurrent reserve','NEW',100000,'demo/last.png',true,true,'ACTIVE');
SELECT apply_inventory_movement(md5('p:mouse')::uuid,'INTAKE',5,'demo:intake:mouse',repeat('a',64),NULL,md5('u:seller-a')::uuid,'Demo opening stock');
SELECT apply_inventory_movement(md5('p:keyboard')::uuid,'INTAKE',3,'demo:intake:keyboard',repeat('a',64),NULL,md5('u:seller-a')::uuid,'Demo opening stock');
SELECT apply_inventory_movement(md5('p:auction')::uuid,'INTAKE',2,'demo:intake:auction',repeat('a',64),NULL,md5('u:seller-b')::uuid,'Demo opening stock');
SELECT apply_inventory_movement(md5('p:last')::uuid,'INTAKE',1,'demo:intake:last',repeat('a',64),NULL,md5('u:seller-a')::uuid,'Demo opening stock');

INSERT INTO carts(id,user_id) VALUES(md5('cart:buyer-b')::uuid,md5('u:buyer-b')::uuid);
INSERT INTO cart_items(id,cart_id,product_id,quantity) VALUES(md5('cart-item:mouse')::uuid,md5('cart:buyer-b')::uuid,md5('p:mouse')::uuid,1);

-- Regular order: two lines, verified sandbox/simulated payment, label but no handoff/OUT.
INSERT INTO orders(id,order_number,buyer_id,seller_id,source,checkout_key,request_hash,status,payment_review_status,total_amount,shipping_fee,shipping_quote_reference,payment_due_at,recipient_name,recipient_phone,delivery_address,delivery_country,pickup_address_id,pickup_contact_name_snapshot,pickup_contact_phone_snapshot,pickup_address_snapshot,paid_at)
SELECT md5('order:fixed')::uuid,'DEMO-FIXED-001',b.id,s.id,'FIXED_PRICE','demo:checkout:fixed',repeat('b',64),'PAID','NONE',930000,30000,'SIMULATED:FLAT-VN:1',clock_timestamp()-interval '3 hours',b.full_name,b.phone,b.delivery_address,'VN',ad.id,ad.contact_name,ad.contact_phone,ad.address_line,clock_timestamp()-interval '4 hours'
FROM users b,users s JOIN user_addresses ad ON ad.user_id=s.id AND ad.is_default AND ad.is_active WHERE b.id=md5('u:buyer-a')::uuid AND s.id=md5('u:seller-a')::uuid;
INSERT INTO order_items(id,order_id,product_id,line_number,quantity,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,unit_price_snapshot,product_version_snapshot)
SELECT md5('item:mouse')::uuid,md5('order:fixed')::uuid,id,1,2,sku_code,title,description,condition,main_image_ref,price_amount,version FROM products WHERE id=md5('p:mouse')::uuid;
INSERT INTO order_items(id,order_id,product_id,line_number,quantity,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,unit_price_snapshot,product_version_snapshot)
SELECT md5('item:keyboard')::uuid,md5('order:fixed')::uuid,id,2,1,sku_code,title,description,condition,main_image_ref,price_amount,version FROM products WHERE id=md5('p:keyboard')::uuid;
INSERT INTO inventory_reservations(id,product_id,order_item_id,quantity,status,expires_at,creation_key,request_hash) VALUES
(md5('hold:mouse')::uuid,md5('p:mouse')::uuid,md5('item:mouse')::uuid,2,'HELD',clock_timestamp()+interval '30 minutes','demo:hold:mouse',repeat('b',64)),
(md5('hold:keyboard')::uuid,md5('p:keyboard')::uuid,md5('item:keyboard')::uuid,1,'HELD',clock_timestamp()+interval '30 minutes','demo:hold:keyboard',repeat('b',64));
SELECT apply_inventory_movement(md5('p:mouse')::uuid,'RESERVE',2,'demo:reserve:mouse',repeat('b',64),md5('hold:mouse')::uuid,NULL,'Demo checkout');
SELECT apply_inventory_movement(md5('p:keyboard')::uuid,'RESERVE',1,'demo:reserve:keyboard',repeat('b',64),md5('hold:keyboard')::uuid,NULL,'Demo checkout');
UPDATE inventory_reservations SET status='CONFIRMED',confirmed_at=clock_timestamp()-interval '4 hours',expires_at=NULL,version=version+1 WHERE id IN (md5('hold:mouse')::uuid,md5('hold:keyboard')::uuid);
INSERT INTO payments(id,order_id,attempt_number,request_key,request_hash,provider_code,provider_mode,merchant_reference,provider_transaction_id,requested_amount,confirmed_amount,status,initiated_at,dispatched_at,verified_at)
VALUES(md5('payment:fixed')::uuid,md5('order:fixed')::uuid,1,'demo:pay:fixed',repeat('c',64),'NEXUS_PAYMENT_SIMULATOR','SIMULATED','DEMO-PAY-001','DEMO-TX-001',930000,930000,'SUCCEEDED',clock_timestamp()-interval '5 hours',clock_timestamp()-interval '5 hours',clock_timestamp()-interval '4 hours');
INSERT INTO shipments(id,order_id,carrier_code,provider_mode,request_reference,request_hash,tracking_code,request_status,delivery_status)
VALUES(md5('shipment:fixed')::uuid,md5('order:fixed')::uuid,'NEXUS_CARRIER_SIMULATOR','SIMULATED','DEMO-SHIP-001',repeat('d',64),'SIM-TRACK-001','SUCCEEDED','AWAITING_HANDOFF');

-- Settled auction: winner is Seller A buying from Seller B; reuse the original hold.
INSERT INTO auctions(id,product_id,creation_key,request_hash,status,starting_price,bid_increment,starts_at,ends_at,highest_bid_id,winning_bid_id,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,product_version_snapshot,shipping_fee_snapshot,shipping_quote_reference,pickup_address_id,pickup_contact_name_snapshot,pickup_contact_phone_snapshot,pickup_address_snapshot,settled_at,winner_payment_due_at)
SELECT md5('auction:won')::uuid,p.id,'demo:auction:won',repeat('e',64),'WON',500000,50000,clock_timestamp()-interval '4 hours',clock_timestamp()-interval '2 hours',md5('bid:won:2')::uuid,md5('bid:won:2')::uuid,p.sku_code,p.title,p.description,p.condition,p.main_image_ref,p.version,30000,'SIMULATED:FLAT-VN:1',ad.id,ad.contact_name,ad.contact_phone,ad.address_line,clock_timestamp()-interval '1 hour',clock_timestamp()+interval '23 hours'
FROM products p JOIN users u ON u.id=p.seller_id JOIN user_addresses ad ON ad.user_id=u.id AND ad.is_default AND ad.is_active WHERE p.id=md5('p:auction')::uuid;
INSERT INTO bids(id,auction_id,bidder_id,sequence_number,amount,request_key,request_hash,accepted_at) VALUES
(md5('bid:won:1')::uuid,md5('auction:won')::uuid,md5('u:buyer-a')::uuid,1,500000,'demo:bid:won:1',repeat('e',64),clock_timestamp()-interval '3 hours'),
(md5('bid:won:2')::uuid,md5('auction:won')::uuid,md5('u:seller-a')::uuid,2,600000,'demo:bid:won:2',repeat('e',64),clock_timestamp()-interval '150 minutes');
INSERT INTO orders(id,order_number,buyer_id,seller_id,source,auction_id,status,payment_review_status,total_amount,shipping_fee,shipping_quote_reference,payment_due_at,recipient_name,recipient_phone,delivery_address,delivery_country,pickup_address_id,pickup_contact_name_snapshot,pickup_contact_phone_snapshot,pickup_address_snapshot)
SELECT md5('order:auction')::uuid,'DEMO-AUCTION-001',b.id,p.seller_id,'AUCTION',a.id,'AWAITING_PAYMENT','NONE',600000+a.shipping_fee_snapshot,a.shipping_fee_snapshot,a.shipping_quote_reference,a.winner_payment_due_at,b.full_name,b.phone,b.delivery_address,'VN',a.pickup_address_id,a.pickup_contact_name_snapshot,a.pickup_contact_phone_snapshot,a.pickup_address_snapshot
FROM auctions a JOIN products p ON p.id=a.product_id JOIN users b ON b.id=md5('u:seller-a')::uuid WHERE a.id=md5('auction:won')::uuid;
INSERT INTO order_items(id,order_id,product_id,line_number,quantity,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,unit_price_snapshot,product_version_snapshot)
SELECT md5('item:auction')::uuid,md5('order:auction')::uuid,product_id,1,1,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,600000,product_version_snapshot FROM auctions WHERE id=md5('auction:won')::uuid;
INSERT INTO inventory_reservations(id,product_id,auction_id,quantity,status,creation_key,request_hash)
VALUES(md5('hold:won')::uuid,md5('p:auction')::uuid,md5('auction:won')::uuid,1,'HELD','demo:hold:won',repeat('e',64));
SELECT apply_inventory_movement(md5('p:auction')::uuid,'RESERVE',1,'demo:reserve:won',repeat('e',64),md5('hold:won')::uuid,NULL,'Demo auction reserve');
UPDATE inventory_reservations SET order_item_id=md5('item:auction')::uuid,transferred_at=clock_timestamp(),expires_at=(SELECT payment_due_at FROM orders WHERE id=md5('order:auction')::uuid),version=version+1 WHERE id=md5('hold:won')::uuid;
SELECT apply_inventory_movement(md5('p:auction')::uuid,'TRANSFER',1,'demo:transfer:won',repeat('e',64),md5('hold:won')::uuid,NULL,'Demo settlement transfer, not OUT');
INSERT INTO payments(id,order_id,attempt_number,request_key,request_hash,provider_code,provider_mode,merchant_reference,requested_amount,status,dispatched_at,reconciliation_due_at)
VALUES(md5('payment:unknown')::uuid,md5('order:auction')::uuid,1,'demo:pay:unknown',repeat('f',64),'NEXUS_PAYMENT_SIMULATOR','SIMULATED','DEMO-PAY-UNKNOWN',630000,'UNKNOWN',clock_timestamp(),clock_timestamp()+interval '5 minutes');

-- Open auction for demo and concurrent-bid test, holding the other unit.
INSERT INTO auctions(id,product_id,creation_key,request_hash,status,starting_price,bid_increment,starts_at,ends_at,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,product_version_snapshot,shipping_fee_snapshot,shipping_quote_reference,pickup_address_id,pickup_contact_name_snapshot,pickup_contact_phone_snapshot,pickup_address_snapshot)
SELECT md5('auction:open')::uuid,p.id,'demo:auction:open',repeat('e',64),'ACTIVE',450000,50000,clock_timestamp()-interval '1 hour',clock_timestamp()+interval '2 hours',p.sku_code,p.title,p.description,p.condition,p.main_image_ref,p.version,30000,'SIMULATED:FLAT-VN:1',ad.id,ad.contact_name,ad.contact_phone,ad.address_line
FROM products p JOIN users u ON u.id=p.seller_id JOIN user_addresses ad ON ad.user_id=u.id AND ad.is_default AND ad.is_active WHERE p.id=md5('p:auction')::uuid;
INSERT INTO inventory_reservations(id,product_id,auction_id,quantity,status,creation_key,request_hash)
VALUES(md5('hold:open')::uuid,md5('p:auction')::uuid,md5('auction:open')::uuid,1,'HELD','demo:hold:open',repeat('e',64));
SELECT apply_inventory_movement(md5('p:auction')::uuid,'RESERVE',1,'demo:reserve:open',repeat('e',64),md5('hold:open')::uuid,NULL,'Demo open auction');
INSERT INTO audit_logs(event_key,actor_id,actor_kind,action,order_id,correlation_id,details)
VALUES('demo:audit:setup',md5('u:admin')::uuid,'USER','DEMO.SETUP',md5('order:fixed')::uuid,md5('trace:seed')::uuid,'Fake data only; payments and shipping SIMULATED, no real funds or carrier');

-- Independent completed order demonstrates automatic immutable receipt issuance.
INSERT INTO products(id,seller_id,category_id,sku_code,title,description,condition,price_amount,main_image_ref,fixed_sale_enabled,auction_enabled,status)
VALUES(md5('p:receipt')::uuid,md5('u:seller-a')::uuid,md5('category:devices')::uuid,'RECEIPT-01','Chứng từ demo','Fake receipt fixture','NEW',100000,'demo/receipt.png',true,false,'ACTIVE');
SELECT apply_inventory_movement(md5('p:receipt')::uuid,'INTAKE',1,'demo:intake:receipt',repeat('a',64));
INSERT INTO orders(id,order_number,buyer_id,seller_id,source,checkout_key,request_hash,status,payment_review_status,total_amount,shipping_fee,shipping_quote_reference,payment_due_at,recipient_name,recipient_phone,delivery_address,delivery_country,pickup_address_id,pickup_contact_name_snapshot,pickup_contact_phone_snapshot,pickup_address_snapshot,paid_at)
SELECT md5('order:receipt')::uuid,'DEMO-RECEIPT-001',b.id,ad.user_id,'FIXED_PRICE','demo:receipt',repeat('a',64),'PAID','NONE',130000,30000,'SIMULATED:RECEIPT',clock_timestamp()+interval '30 minutes',b.full_name,b.phone,b.delivery_address,'VN',ad.id,ad.contact_name,ad.contact_phone,ad.address_line,clock_timestamp()
FROM users b,user_addresses ad WHERE b.id=md5('u:buyer-a')::uuid AND ad.id=md5('address:seller-a')::uuid;
INSERT INTO order_items(id,order_id,product_id,line_number,quantity,sku_snapshot,product_title_snapshot,product_description_snapshot,condition_snapshot,image_ref_snapshot,unit_price_snapshot,product_version_snapshot)
SELECT md5('item:receipt')::uuid,md5('order:receipt')::uuid,id,1,1,sku_code,title,description,condition,main_image_ref,price_amount,version FROM products WHERE id=md5('p:receipt')::uuid;
INSERT INTO inventory_reservations(id,product_id,order_item_id,quantity,status,expires_at,creation_key,request_hash)
VALUES(md5('hold:receipt')::uuid,md5('p:receipt')::uuid,md5('item:receipt')::uuid,1,'HELD',clock_timestamp()+interval '30 minutes','demo:hold:receipt',repeat('a',64));
SELECT apply_inventory_movement(md5('p:receipt')::uuid,'RESERVE',1,'demo:reserve:receipt',repeat('a',64),md5('hold:receipt')::uuid);
UPDATE inventory_reservations SET status='CONFIRMED',confirmed_at=clock_timestamp(),expires_at=NULL,version=version+1 WHERE id=md5('hold:receipt')::uuid;
INSERT INTO payments(order_id,attempt_number,request_key,request_hash,provider_code,provider_mode,merchant_reference,provider_transaction_id,requested_amount,confirmed_amount,status,verified_at)
VALUES(md5('order:receipt')::uuid,1,'demo:pay:receipt',repeat('a',64),'NEXUS_PAYMENT_SIMULATOR','SIMULATED','DEMO-PAY-RECEIPT','DEMO-TX-RECEIPT',130000,130000,'SUCCEEDED',clock_timestamp());
INSERT INTO shipments(id,order_id,carrier_code,provider_mode,request_reference,request_hash,tracking_code,request_status,delivery_status)
VALUES(md5('shipment:receipt')::uuid,md5('order:receipt')::uuid,'NEXUS_CARRIER_SIMULATOR','SIMULATED','DEMO-SHIP-RECEIPT',repeat('a',64),'SIM-TRACK-RECEIPT','SUCCEEDED','AWAITING_HANDOFF');
SELECT apply_shipment_event(md5('shipment:receipt')::uuid,'demo:carrier:receipt:delivered','DELIVERED',clock_timestamp());

