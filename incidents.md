BUG 1:
How found: compared how start and end are built; only end had +05:30.
Cause: on a UTC server the day started at 5:30 AM IST, so leads from 12:00 to 5:30 AM were skipped.
Fix: set the IST offset explicitly.

Bug 2:
Fix leads today counter
How found: the README says Lambda runs several copies and shuts idle ones down, and the counter was a variable in memory.
Cause: each copy counted only its own leads, and a new copy started at zero. The day also changed at UTC midnight, or 5:30 AM IST.
Fix: count from the database, starting at midnight IST.
