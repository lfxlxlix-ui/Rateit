# Player hours provider

RATEIT's player-hours integration uses a provider adapter so the data source can be changed without coupling the API to a particular website.

## Contract

- Implement `PlayerHoursProvider.getPlayerHours(uid)` for a source that explicitly permits this integration method.
- Return the same UID that was requested, a finite non-negative hours value, an ISO-compatible observation timestamp, and a source identifier.
- Return `null` when the source has no hours value. Never convert missing data or request failures to zero.
- Keep source credentials and session material out of the frontend, Telegram Mini App, repository, logs, and database.
- Apply a conservative request schedule and source-published rate limits. The intended RATEIT refresh cadence is no more than once per player per 24 hours.

## Current status

This is only the provider contract and validation layer. No So2Stats scraper, browser automation, Telegram-account session handling, or scheduled job is implemented. Those require confirmation of an approved access method from the data provider.

## Planned flow

1. A scheduled worker selects players whose last successful check is at least 24 hours old.
2. The configured provider fetches hours for the UID.
3. The worker validates the returned UID and hours.
4. RATEIT stores the value and observation timestamp.
5. On missing data, provider errors, or rate limiting, RATEIT retains the last known value and records the failed check separately.
