##BUG 1:fix time issue
-How found: compared how start and end are built; only end had +05:30.
-Cause: on a UTC server the day started at 5:30 AM IST, so leads from 12:00 to 5:30 AM were skipped.
-Fix: set the IST offset explicitly.

##Bug 2:Fix leads today counter
-How found: the README says Lambda runs several copies and shuts idle ones down, and the -counter was a variable in memory.
-Cause: each copy counted only its own leads, and a new copy started at zero. The day also changed at UTC midnight, or 5:30 AM IST.
-Fix: count from the database, starting at midnight IST.

##Bug 3:Load leads list in one query
-How found: read the list route and saw database queries inside a loop.
-Cause: two extra queries per lead. With 400 leads that's about 800 round trips at 10 ms each, or roughly 8 seconds.
-Fix: one query with joins. I tested the query count instead of timing, because timing tests can be flaky.

##Bug 4:Restrict leads by team.
-How found: compared the code in access.js with the rules in its own comment, then checked the other lead routes.
-Cause: managers got every lead, and the view and add-note routes checked no permissions at all.
-Fix: limit managers to their team and use the same rule on all three routes. A blocked lead returns 404, so it doesn't reveal that the lead exists.

##Bug 5:Backfill note content.
-How found: the app reads content, so I checked the migration that fills it.
-Cause: a new column starts as NULL in every row, so 003's condition matched nothing.
-Fix: a new migration that copies body where content is empty. No text was lost, because body was kept, and newer notes aren't overwritten.

##Bug 6:Prevent duplicate enquiries
-How found: the README says mobile users often tap Send twice, and submission_id was saved but never checked.
-Cause: every request sent an email and inserted a row.
-Fix: a unique index, and save before emailing. Checking first and then inserting wouldn't be safe, because two requests could both pass the check.
-Trade-off: if the email fails, the lead is still saved, but a retry won't resend the email. A retry queue would solve that, but it's beyond this fix.