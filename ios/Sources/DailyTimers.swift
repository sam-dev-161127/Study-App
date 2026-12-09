import SwiftUI
import DeviceActivity
import FamilyControls
import ManagedSettings

private struct DailyRule: Identifiable, Codable {
    var id = UUID()
    var token: ApplicationToken
    var minutes: Int
    var activity: DeviceActivityName { .init("daily-" + id.uuidString) }
}

struct DailyTimersView: View {
    @AppStorage("dailyAppRules") private var saved = Data()
    @State private var selection = FamilyActivitySelection()
    @State private var choosing = false
    @State private var draft: DailyRule?
    @State private var message = ""
    private var rules: [DailyRule] { (try? JSONDecoder().decode([DailyRule].self, from: saved)) ?? [] }

    var body: some View {
        List {
            Section {
                Button("Choose an app") {
                    Task {
                        do {
                            try await AuthorizationCenter.shared.requestAuthorization(for: .individual)
                            selection = FamilyActivitySelection()
                            choosing = true
                        } catch { message = "Allow Screen Time access to use daily timers." }
                    }
                }
                if !message.isEmpty { Text(message).foregroundStyle(.secondary) }
            } footer: { Text("Choose one app and give it a daily allowance. Repeat for each app.") }
            Section("Your timers") {
                ForEach(rules) { rule in
                    Button { draft = rule } label: {
                        HStack { Label(rule.token); Spacer(); Text("\(rule.minutes) min").monospacedDigit() }
                    }
                }
            }
            Section("How timers work") {
                Text("Screen Time pauses each app when its daily allowance runs out. Allowances renew each day. Your Focus rules can pause an app sooner.")
                Text("Tap a saved timer to edit its minutes or remove it.")
            }
        }
        .navigationTitle("Daily app timers")
        .familyActivityPicker(isPresented: $choosing, selection: $selection)
        .onChange(of: choosing) { open in
            guard !open else { return }
            let tokens = selection.applicationTokens
            guard tokens.count == 1, let token = tokens.first,
                  selection.categoryTokens.isEmpty, selection.webDomainTokens.isEmpty else {
                if !tokens.isEmpty || !selection.categoryTokens.isEmpty || !selection.webDomainTokens.isEmpty {
                    message = "Select one individual app for this timer."
                }
                return
            }
            message = ""
            draft = rules.first { $0.token == token } ?? DailyRule(token: token, minutes: 55)
        }
        .sheet(item: $draft) { rule in
            DailyRuleEditor(rule: rule, existing: rules.contains { $0.id == rule.id }, apply: save, remove: remove)
        }
    }

    private func save(_ rule: DailyRule) throws {
        let threshold = DateComponents(minute: rule.minutes)
        let event: DeviceActivityEvent
        if #available(iOS 17.4, *) {
            event = DeviceActivityEvent(applications: [rule.token], threshold: threshold, includesPastActivity: true)
        } else {
            event = DeviceActivityEvent(applications: [rule.token], threshold: threshold)
        }
        let schedule = DeviceActivitySchedule(intervalStart: DateComponents(hour: 0, minute: 0),
                                              intervalEnd: DateComponents(hour: 23, minute: 59, second: 59), repeats: true)
        let encoded = try JSONEncoder().encode(rules.filter { $0.id != rule.id } + [rule])
        let store = ManagedSettingsStore(named: .init(rule.activity.rawValue))
        let oldShield = store.shield.applications
        store.clearAllSettings()
        do {
            try DeviceActivityCenter().startMonitoring(rule.activity, during: schedule, events: [.init("limit"): event])
        } catch {
            store.shield.applications = oldShield
            throw error
        }
        saved = encoded
    }

    private func remove(_ rule: DailyRule) throws {
        let encoded = try JSONEncoder().encode(rules.filter { $0.id != rule.id })
        DeviceActivityCenter().stopMonitoring([rule.activity])
        ManagedSettingsStore(named: .init(rule.activity.rawValue)).clearAllSettings()
        saved = encoded
    }
}

private struct DailyRuleEditor: View {
    var rule: DailyRule
    var existing: Bool
    var apply: (DailyRule) throws -> Void
    var remove: (DailyRule) throws -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var value = ""
    @State private var error = ""
    var body: some View {
        NavigationStack {
            Form {
                Label(rule.token)
                Section("Daily allowance in minutes") {
                    TextField("1–1440", text: $value).keyboardType(.numberPad)
                }
                if !error.isEmpty { Text(error) }
                Button("Save timer") {
                    guard let minutes = Int(value), (1...1440).contains(minutes) else {
                        error = "Choose between 1 and 1,440 minutes."; return
                    }
                    var updated = rule
                    updated.minutes = minutes
                    do { try apply(updated); dismiss() } catch { self.error = error.localizedDescription }
                }
                if existing {
                    Button("Remove timer", role: .destructive) {
                        do { try remove(rule); dismiss() } catch { self.error = error.localizedDescription }
                    }
                }
            }
            .navigationTitle("App timer")
            .toolbar { Button("Cancel") { dismiss() } }
            .onAppear { value = String(rule.minutes) }
        }
    }
}
