BUG 1:
How found: compared how start and end are built; only end had +05:30.
Cause: on a UTC server the day started at 5:30 AM IST, so leads from 12:00 to 5:30 AM were skipped.
Fix: set the IST offset explicitly.

