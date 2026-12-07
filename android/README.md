# RATEIT Checker for Android

Native Android companion app scaffold for Huawei devices. It does not require Google Play Services.

## Current prototype (0.1.0)
- Native Kotlin Android app.
- Stores a local list of Standoff 2 UIDs.
- Schedules a WorkManager job with a 7-day interval.
- Keeps game account credentials out of the app.

## Not implemented yet
- Standoff 2 profile navigation or screen automation.
- Hours OCR / screenshot parsing.
- Reliable ban-status provider.
- RATEIT API authentication and upload.
- Neon writes.

The scheduled worker is intentionally a placeholder. It does not claim that a profile was checked. Real collection must use an access method permitted by the game and data provider. An inaccessible profile is never interpreted as a ban.

## Build
Open this android directory in Android Studio and build the app debug variant, or use the repository GitHub Actions workflow to build an APK artifact.
