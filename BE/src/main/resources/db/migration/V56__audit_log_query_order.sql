CREATE INDEX audit_logs_chronological ON audit_logs (occurred_at DESC, id);
