-- Production may already hold duplicates. Keep every row, but leave the
-- submission_id only on the first one so the unique index can be created.
UPDATE leads SET submission_id = NULL
WHERE id NOT IN (SELECT MIN(id) FROM leads GROUP BY submission_id);

CREATE UNIQUE INDEX leads_submission_id ON leads (submission_id);