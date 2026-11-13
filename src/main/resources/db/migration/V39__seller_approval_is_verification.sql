-- The seller application approval is now the only staff check: an approved seller is verified (the separate "verification request" step is gone).
-- Sellers approved before this change are brought in line; a seller whose verification was refused or revoked by staff (REJECTED, or NONE with a note) is left as it is.
INSERT INTO seller_profiles(seller_id, verification_status, verified_at)
SELECT u.id, 'VERIFIED', clock_timestamp() FROM users u
WHERE u.seller_approved_at IS NOT NULL AND u.role_id = (SELECT id FROM roles WHERE code = 'SELLER')
ON CONFLICT (seller_id) DO UPDATE
  SET verification_status = 'VERIFIED', verified_at = coalesce(seller_profiles.verified_at, clock_timestamp()), version = seller_profiles.version + 1, updated_at = clock_timestamp()
  WHERE seller_profiles.verification_status IN ('NONE', 'PENDING') AND seller_profiles.verification_note IS NULL;
