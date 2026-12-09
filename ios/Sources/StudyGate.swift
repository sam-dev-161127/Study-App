import SwiftUI
import WidgetKit
import FamilyControls
import ManagedSettings

@main struct StudyGateApp: App {
    var body: some Scene { WindowGroup { FocusView() } }
}

struct FocusView: View {
    @AppStorage("goalMinutes") private var minutes = 25
    @AppStorage("goalEnd") private var goalEnd = 0.0
    @AppStorage("active") private var active = false
    @AppStorage("adult") private var adult = true
    @AppStorage("unlock") private var unlock = 0.0
    @AppStorage("mode") private var mode = 0
    @AppStorage("channels") private var channels = ""
    @AppStorage("selection") private var saved = Data()
    @AppStorage("youtube") private var savedYouTube = Data()
    @State private var selection = FamilyActivitySelection()
    @State private var youtube = FamilyActivitySelection()
    @AppStorage("accessIntroSeen") private var accessIntroSeen = false
    @State private var accessSheet = false
    @State private var picker = false
    @State private var ytPicker = false
    @State private var library = false
    @State private var message = ""
    @State private var busy = false
    private let store = ManagedSettingsStore(named: .init("study"))
    private var needsBlocking: Bool {
        adult || mode != 0 || !selection.applicationTokens.isEmpty || !selection.categoryTokens.isEmpty || !selection.webDomainTokens.isEmpty
    }
    private let catalog = [
        ("PW Foundation","UCphU2bAGmw304CFAzy0Enuw"),
        ("ExpHub 9th & 10th","UC4rZpoEdeFLF4x9walsyoSw"),
        ("Magnet Brains","UC3HS6gQ79jjn4xHxogw0HiA"),
        ("Next Toppers","UC6k0UlWg59GNng1T-3X71DA"),
        ("Khan Academy","UC4a-Gbdw7vOaccHmFo40b9g"),
        ("3Blue1Brown","UCYO_jab_esuFRV4b17AJtAw"),
        ("Khan Academy India", "UCU0kWLAbhVGxXarmE3b8rHg"),
        ("CrashCourse", "UCX6b17PVsYBQ0ip5gyeme-Q"),
        ("TED-Ed", "UCsooa4yRKGN_zEE8iknghZA"),
        ("Math Antics", "UCBuMwlP7kHkNxdPAqtFSJTw"),
        ("Amoeba Sisters", "UCb2GCoLSBXjmI_Qj1vk-44g"),
        ("Neso Academy", "UCQYMhOMi_Cdj1CEAU-fv80A"),
        ("Periodic Videos", "UCtESv1e7ntJaLJYKIO1FoYw"),
        ("The Organic Chemistry Tutor", "UCEWpbFLzoYGPfuWUMFPSaoA"),
        ("MinutePhysics", "UCUHW94eEFW7hkUMVaZz4eDg"),
        ("Veritasium", "UCHnyfMqiRRG1u-2MsSQLbXA"),
        ("Numberphile", "UCoxcjq-8xIDTYp3uz647V5A"),
        ("Computerphile", "UC9-y-6csu5WGm29I7JiwpnA"),
        ("freeCodeCamp.org", "UC8butISFwT-Wl7EV0hUK0BQ"),
        ("MIT OpenCourseWare", "UCEBb1b_L6zDS3xTUrIALZOw")
    ]
    private var ids: [String] { channels.split(whereSeparator: { $0.isWhitespace }).map(String.init) }
    var body: some View {
        NavigationStack {
            Form {
                Section {
                    VStack(alignment: .leading, spacing: 12) {
                        Text(active ? "Focus session" : "Session length").font(.subheadline)
                        if active && goalEnd > Date().timeIntervalSince1970 {
                            TimelineView(.periodic(from: .now, by: 1)) { time in
                                let left = max(0, Int(ceil(goalEnd - time.date.timeIntervalSince1970)))
                                Text(left == 0 ? "Goal complete" : String(format: "%d:%02d", left / 60, left % 60))
                                    .font(.largeTitle.bold()).monospacedDigit()
                            }
                        } else if active {
                            Text("Focus is on").font(.largeTitle.bold())
                        } else {
                            HStack {
                                VStack { Text("Hours"); Picker("Hours", selection: Binding(get: { minutes / 60 }, set: { minutes = min(1440, max(1, $0 * 60 + minutes % 60)) })) {
                                    ForEach(0...24, id: \.self) { Text("\($0)").tag($0) }
                                }.pickerStyle(.wheel) }
                                Text(":")
                                VStack { Text("Minutes"); Picker("Minutes", selection: Binding(get: { minutes % 60 }, set: { minutes = min(1440, max(1, minutes / 60 * 60 + $0)) })) {
                                    ForEach(0..<60, id: \.self) { Text(String(format: "%02d", $0)).tag($0) }
                                }.pickerStyle(.wheel) }
                            }.frame(height: 160)
                        }
                    }.padding(.vertical, 10).foregroundStyle(.primary)
                }.listRowBackground(Color(red: 1, green: 0.98, blue: 0.92))
                Section {
                    NavigationLink { List {
                        DisclosureGroup("I got a disappointing mark") { Text("It hurts to hand in work you cared about and get it back covered in corrections. Give yourself a moment before you read the number again. Somewhere on that page is a step you almost understood. Find it."); Text("Pick one missed question. Cover the answer and try just the first step again.").font(.callout) }
                        DisclosureGroup("I missed a study day") { Text("Yesterday may have needed something else from you. The paragraph you understood on Tuesday is still yours on Thursday. You can open the book at the bookmark you left."); Text("Read the last two lines you remember. Write the question you want the next page to answer.").font(.callout) }
                        DisclosureGroup("Everyone seems ahead") { Text("You see the moment someone raises a hand. You rarely see the evenings they spent stuck on the same idea. Your question deserves space in that classroom too."); Text("Write down the exact point where you lose the thread. Take that sentence to a teacher or friend.").font(.callout) }
                        DisclosureGroup("I keep reaching for my phone") { Text("Sometimes the hand goes to the phone just as the question gets uncomfortable. Catching that moment is a skill you can practise. Even noticing it once gives you a choice."); Text("Put your phone face down. On paper, finish the sentence “The part I am stuck on is…”").font(.callout) }
                        DisclosureGroup("I feel exhausted") { Text("Rest belongs in a study plan. You can care deeply about your future and still close the book for tonight. Leave a small kindness for the person who will open it tomorrow."); Text("Leave a bookmark and write one easy starting point for your next session.").font(.callout) }
                    }.navigationTitle("When studying feels hard") } label: { Label("When studying feels hard", systemImage: "leaf") }
                    NavigationLink { List { Section("NEVER GIVE UP") { Text("NGU was built by a student for students. Every focus tool here is free, so a family subscription never stands between you and a quiet hour to learn.") } }.navigationTitle("About NGU") } label: { Label("About NGU", systemImage: "info.circle") }
                }
                Button("Feature permissions") { accessSheet = true }
                NavigationLink("Screen time") { ScreenTimeView() }
                NavigationLink("Daily app timers") { DailyTimersView() }
                if active {
                    Section("Session settings") {
                        if needsBlocking && AuthorizationCenter.shared.authorizationStatus != .approved {
                            Text("Screen Time permission is missing. Blocking requires authorization.")
                        }
                        if mode == 2 { Button("Open study library") { library = true } }
                        TimelineView(.periodic(from: .now, by: 1)) { time in
                            if time.date.timeIntervalSince1970 >= max(goalEnd,unlock) {
                                Button("Finish session") {
                                    store.clearAllSettings()
                                    active = false
                                }
                            }
                        }
                    }
                } else {
                    Section("Apps and websites") {
                        Button("Choose apps and websites") { authorize { picker = true } }
                        Text("\(selection.applicationTokens.count) apps · \(selection.categoryTokens.count) categories · \(selection.webDomainTokens.count) sites").foregroundStyle(.secondary)
                        Toggle("Filter adult websites", isOn: $adult)
                    }
                    Section("YouTube") {
                        Picker("Access", selection: $mode) {
                            Text("Leave available").tag(0)
                            Text("Block YouTube").tag(1)
                            Text("Approved channels only").tag(2)
                        }
                        if mode != 0 {
                            Button("Select YouTube in the app picker") { authorize { ytPicker = true } }
                            Text("Select the YouTube app itself. Screen Time keeps the selected app’s identity private from NGU.").font(.footnote)
                        }
                        if mode == 2 {
                            ForEach(catalog.indices, id: \.self) { index in
                                let item = catalog[index]
                                Toggle(item.0, isOn: Binding(get: { ids.contains(item.1) }, set: { on in
                                    var values = ids.filter { $0 != item.1 }
                                    if on { values.append(item.1) }
                                    channels = values.joined(separator: "\n")
                                }))
                            }
                            let presets = Set(catalog.map { $0.1 })
                            TextField("Other channel IDs (optional)", text: Binding(get: {
                                channels.components(separatedBy: "\n").filter { !presets.contains($0) }.joined(separator: "\n")
                            }, set: { text in
                                channels = (ids.filter { presets.contains($0) } + [text]).joined(separator: "\n")
                            }), axis: .vertical).textInputAutocapitalization(.never).autocorrectionDisabled()
                        }
                    }
                    Section {
                        Text("Once you start, the session stays locked until your timer finishes.").font(.footnote)
                        Button("Start focus") { begin() }.font(.headline)
                    }
                }
            }
            .disabled(busy)
            .navigationTitle("NGU")
            .preferredColorScheme(.light)
            .tint(Color(red: 0.68, green: 0.31, blue: 0.02))
            .toolbar { NavigationLink("Student guide") {
                List {
                    Section("Set study time") { Text("Scroll Hours and Minutes to choose your session length.") }
                    Section("Choose distractions") { Text("Select apps to pause and allow Screen Time access when prompted.") }
                    Section("Study channels") { Text("Choose educational channels and open the study library to see their recent lessons.") }
                }.navigationTitle("Student guide")
            } }
            .onAppear {
                syncWidget()
                if !accessIntroSeen && !active { accessSheet = true }
                selection = (try? JSONDecoder().decode(FamilyActivitySelection.self, from: saved)) ?? FamilyActivitySelection()
                youtube = (try? JSONDecoder().decode(FamilyActivitySelection.self, from: savedYouTube)) ?? FamilyActivitySelection()
            }
            .onChange(of: active) { _ in syncWidget() }
            .onChange(of: minutes) { _ in syncWidget() }
            .onChange(of: selection) { if let data = try? JSONEncoder().encode($0) { saved = data } }
            .onChange(of: youtube) { if let data = try? JSONEncoder().encode($0) { savedYouTube = data } }
            .familyActivityPicker(isPresented: $picker, selection: $selection)
            .familyActivityPicker(isPresented: $ytPicker, selection: $youtube)
            .sheet(isPresented: $accessSheet, onDismiss: { accessIntroSeen = true }) { AccessIntro() }
            .sheet(isPresented: $library) { NavigationStack { Reader(ids: ids).navigationTitle("Lessons").navigationBarTitleDisplayMode(.inline).toolbar { Button("Done") { library = false } } } }
            .alert("NGU", isPresented: Binding(get: { !message.isEmpty }, set: { if !$0 { message = "" } })) { Button("OK") {} } message: { Text(message) }
        }
    }
    private func authorize(_ action: @escaping () -> Void) {
        busy = true
        Task { @MainActor in
            defer { busy = false }
            do {
                try await AuthorizationCenter.shared.requestAuthorization(for: .individual)
                action()
            } catch { message = error.localizedDescription }
        }
    }
    private func begin() {
        if mode == 2 && (ids.isEmpty || ids.count > 20 || !ids.allSatisfy({ $0.range(of: "^UC[A-Za-z0-9_-]{22}$", options: .regularExpression) != nil })) {
            message = "Enter 1–20 valid YouTube channel IDs."; return
        }
        if mode != 0 && youtube.applicationTokens.isEmpty { message = "Select YouTube in the app picker first."; return }
        if !needsBlocking { startTimer(); return }
        authorize {
            var apps = selection.applicationTokens
            if mode != 0 { apps.formUnion(youtube.applicationTokens) }
            store.shield.applications = apps.isEmpty ? nil : apps
            store.shield.applicationCategories = selection.categoryTokens.isEmpty ? nil : .specific(selection.categoryTokens)
            store.shield.webDomains = selection.webDomainTokens.isEmpty ? nil : selection.webDomainTokens
            store.shield.webDomainCategories = selection.categoryTokens.isEmpty ? nil : .specific(selection.categoryTokens)
            let domains = Set((mode == 0 ? [] : ["youtube.com","www.youtube.com","m.youtube.com","youtu.be","music.youtube.com"]).map { WebDomain(domain: $0) })
            store.webContent.blockedByFilter = adult ? .auto(domains, except: []) : (domains.isEmpty ? nil : .specific(domains))
            startTimer()
        }
    }
    private func syncWidget() {
        let store = UserDefaults(suiteName: "group.org.studygate.app.widgets")
        store?.set(active ? goalEnd : 0, forKey: "end")
        store?.set(minutes, forKey: "minutes")
        WidgetCenter.shared.reloadTimelines(ofKind: "NGUFocus")
    }
    private func startTimer() {
        goalEnd = Date().timeIntervalSince1970 + Double(minutes * 60)
        unlock = goalEnd
        active = true
    }
}

private struct AccessIntro: View {
    @ObservedObject private var center = AuthorizationCenter.shared
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var requesting = false
    @State private var error = ""
    var body: some View {
        NavigationStack {
            Form {
                Section("Screen Time") {
                    Text("Allow NGU to pause your chosen apps, apply website rules, and run daily app timers on this device.")
                    Label(center.authorizationStatus == .approved ? "Access enabled" : "Access required for blocking", systemImage: center.authorizationStatus == .approved ? "checkmark.circle" : "shield")
                    if center.authorizationStatus != .approved {
                        Button("Enable Screen Time") {
                            Task { @MainActor in
                                requesting = true
                                defer { requesting = false }
                                do { try await center.requestAuthorization(for: .individual); error = "" }
                                catch { self.error = error.localizedDescription }
                            }
                        }.disabled(requesting)
                    }
                    if !error.isEmpty { Text(error) }
                }
                Button("Continue") { dismiss() }
            }
            .animation(reduceMotion ? nil : .easeOut(duration: 0.16), value: center.authorizationStatus == .approved)
            .navigationTitle("Feature permissions")
        }
    }
}
