-- Business audit 2026-10-15, NX-27: sellers upload product images instead of typing a URL.
-- Files are validated by their content (PNG/JPEG/WebP only, at most 2 MB), stored immutably with their owner, and served from the API under a random id.
-- Nothing is ever overwritten or deleted, so an order or auction that shows an image keeps showing it.

CREATE TABLE media_files (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  owner_id uuid NOT NULL,
  content_type text NOT NULL CHECK (content_type IN ('image/png', 'image/jpeg', 'image/webp')),
  size_bytes integer NOT NULL CHECK (size_bytes BETWEEN 1 AND 2097152),
  sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  data bytea NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CHECK (length(data) = size_bytes)
);
ALTER TABLE media_files ADD CONSTRAINT media_files_fk1 FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX media_files_by_owner ON media_files(owner_id, created_at DESC);
CREATE TRIGGER immutable_media_files BEFORE UPDATE OR DELETE ON media_files FOR EACH ROW EXECUTE FUNCTION deny_history_change();
GRANT SELECT, INSERT ON media_files TO nexus_app;

INSERT INTO permissions(id,code,description) VALUES (md5('permission:MEDIA.UPLOAD')::uuid,'MEDIA.UPLOAD','Upload product images');
INSERT INTO role_permissions(role_id,permission_id) VALUES
 (md5('role:SELLER')::uuid,md5('permission:MEDIA.UPLOAD')::uuid),
 (md5('role:ADMIN')::uuid,md5('permission:MEDIA.UPLOAD')::uuid);
