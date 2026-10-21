-- OPTIONAL LOCAL DEMO ONLY. Apply explicitly to the dedicated identity demo DB after migration.
-- This is NOT a Flyway migration and must not run automatically in production.
-- Then start with SPRING_PROFILES_ACTIVE=identity-demo to enable the shared FAKE password.
BEGIN;
INSERT INTO identity.users(id,email,full_name,phone,password_hash,status,role_id,seller_approved_at)
SELECT (substr(md5('identity-demo:u:'||account),1,8)||'-'||substr(md5('identity-demo:u:'||account),9,4)||'-'||substr(md5('identity-demo:u:'||account),13,4)||'-'||substr(md5('identity-demo:u:'||account),17,4)||'-'||substr(md5('identity-demo:u:'||account),21,12))::uuid,account||'@nexus-demo.invalid','Demo '||account,'0900000000',
 '!DEMO_LOGIN_DISABLED!','ACTIVE',(substr(md5('role:'||role),1,8)||'-'||substr(md5('role:'||role),9,4)||'-'||substr(md5('role:'||role),13,4)||'-'||substr(md5('role:'||role),17,4)||'-'||substr(md5('role:'||role),21,12))::uuid,
 CASE WHEN role='SELLER' THEN clock_timestamp() END
FROM (VALUES ('admin','ADMIN'),('support','SUPPORT'),('seller-a','SELLER'),('seller-b','SELLER'),('buyer-a','BUYER'),('buyer-b','BUYER')) AS fixtures(account,role)
ON CONFLICT(id) DO NOTHING;
COMMIT;
