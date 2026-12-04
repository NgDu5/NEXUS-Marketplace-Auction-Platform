CREATE TABLE support_assistant_quota (
    quota_day date NOT NULL,
    bucket text NOT NULL,
    calls integer NOT NULL CHECK (calls > 0),
    PRIMARY KEY (quota_day, bucket)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON support_assistant_quota TO nexus_app;
