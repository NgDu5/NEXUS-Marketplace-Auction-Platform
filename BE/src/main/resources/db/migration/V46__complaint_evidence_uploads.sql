-- A buyer can attach photos they uploaded themselves to a complaint (link /api/v1/media/<id>), besides the bundled /assets/ pictures and https links.
-- Whether the photo belongs to the buyer is checked by the service when the complaint opens. Additive, forward only.
ALTER TABLE case_evidence DROP CONSTRAINT case_evidence_ref_check;
ALTER TABLE case_evidence ADD CONSTRAINT case_evidence_ref_check CHECK (ref ~ '^(/assets/|/api/v1/media/|https://)');
