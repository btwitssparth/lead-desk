-- 003 filtered on "content IS NOT NULL" right after adding the column, so it copied nothing.
UPDATE notes SET content = body WHERE content IS NULL;