# Implementation and release scope

## Architecture

The signed Android application combines an offline WebView interface with native package selection, device permission flows, persistent settings and enforcement. The local interface loads bundled scripts and styles and blocks network loads. Only this trusted interface has the native bridge. The educational player and study browser use separate WebViews without the bridge.

Main coordinates configuration, saved local session records, URI-based export and navigation. Agenda derives study and rest time from persisted timestamps. Within the same boot it uses elapsed realtime; after reboot it uses the saved wall clock. Session retains support for older timer records. FocusService reads foreground package names and responds to configured restrictions. The native rules picker uses Android launchable package visibility. StudyGate does not require device-owner enrollment; the additional uninstall step uses normal, revocable admin activation. The previous optional guard declares no wipe, camera or password policy.

## Website coverage and education

Custom allow and deny rules match DNS label boundaries, including subdomains, in StudyBrowser. An explicit allow takes priority; education-only then rejects all other domains. Other policies include custom blocks and nine small curated domain groups. These lists are examples, not complete classifications. Exam mode pauses detected external browsers and enforces the education-only policy in the in-app browser. Family Private DNS separately filters adult-content and malware domains in apps using the Android resolver. The status reflects the active network. StudyGate does not run a VPN, decrypt HTTPS, install certificates, override another app’s encrypted DNS or promise complete device-wide category coverage. Some sites require JavaScript or third-party resources, which the restricted browser may not load.

The channel list is bundled. Recent public uploads come from YouTube Atom feeds. Each feed and video must match its selected channel. The privacy-enhanced YouTube player may decline an embed, require connectivity or show its own controls and ads. Opening a GitHub or Instagram developer icon opens its profile. The releases link is separate.

## Privacy and permissions

The app stores preferences, aggregates, study sessions and tasks privately on the device. There is no analytics backend or credential collection. Viewing educational videos contacts YouTube; optional websites and system DNS contact their respective providers. No keystrokes, private messages, browsing history or screen text are recorded by Accessibility. The optional study browser counts blocked visits without retaining URLs. Data export uses Android's document picker. Settings can clear study history. Android's Clear storage erases all app data. On-device privacy also depends on the phone's lock and Android configuration.

Network access and network-state access support feeds, browsing and DNS diagnostics. Accessibility consent is required only for app restrictions. The revocable device-admin guard is opt-in. Boot broadcasts reconcile the optional guard after restart. No private signing keys, network credentials or SDK caches belong in this project.

## Known gaps against the 33-section brief

This release does not complete every item in the specification. Recurring background study schedules, notification/DND automation, per-task reminders, subtasks and recurrence, automatic release polling, full history backup/restore, YouTube handle lookup and video bookmarking, maintained category-list subscriptions, device-wide custom domain filtering and full analytics charts are outstanding. Normal, Deep and Custom currently share most enforcement; Exam adds browser restrictions. Themes are implemented in the main five-tab interface; some native screens and the video reader retain their own styling. Not all requested dashboard widgets, wellbeing features, timer customizations, custom palette management or dynamic Material You colors are implemented. Public distribution of a personal email and selection of a software license require the developer’s approval.

## Dependencies and license status

Android system SDK, Android System WebView and platform org.json provide runtime functionality. The Gradle unit-test dependencies are JUnit 4, Hamcrest and JSON-java. The test dependencies are not bundled into the APK. YouTube, GitHub and Instagram names identify their respective services. No project license has been selected by the owner.
