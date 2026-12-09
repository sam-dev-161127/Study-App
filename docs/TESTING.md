# Verification

Android SDK 35 build tools compiled Java, packaged app resources, aligned the ZIP and signed the APK. The bundled signing certificate was compared with version 1.5.

Three JVM tests exercised multi-break calculations, manual eligibility, early finish, domain boundaries, explicit allow rules and invalid schemes. The project’s Gradle tests are under android/app/src/test/. Browser UI checks exercised onboarding and username rendering, break length validation, 27 palettes in both light and dark, eight timer layouts and both developer profile destinations. The screenshots in this directory show the production bundled UI rendered in headless Chromium at a phone viewport. The running-session screenshot uses a simulated timer.

Live feeds were checked by channel ID; docs/channel-check.json lists the results. The reader regression suite tested approved versus foreign video IDs, malformed IDs, offline data and available feed fixtures. Physical phone installation, live YouTube playback, OEM background restrictions, network changes and permissions still require device testing. There was no instrumented Android or iOS device in this run. A signed package and successful browser checks do not certify production readiness.
