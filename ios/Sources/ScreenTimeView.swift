import SwiftUI
import FamilyControls
import DeviceActivity

/// The system report extension renders app usage inside this view.
struct ScreenTimeView: View {
    @ObservedObject private var authorization = AuthorizationCenter.shared
    @State private var period = "Today"
    @State private var message = ""

    private var filter: DeviceActivityFilter {
        var calendar = Calendar.current
        calendar.firstWeekday = 2
        let components: [String: Calendar.Component] = ["Week": .weekOfYear, "Month": .month, "Year": .year]
        let now = Date()
        let start = calendar.dateInterval(of: components[period] ?? .day, for: now)!.start
        return DeviceActivityFilter(segment: .daily(during: DateInterval(start: start, end: now)),
                                    users: .all, devices: .init([.iPhone, .iPad]))
    }

    var body: some View {
        VStack {
            Picker("Period", selection: $period) {
                ForEach(["Today", "Week", "Month", "Year"], id: \.self) { Text($0) }
            }.pickerStyle(.segmented).padding()
            if authorization.authorizationStatus == .approved {
                DeviceActivityReport(.init("NGU app usage"), filter: filter)
            } else {
                Text("Allow Screen Time access to see your most-used apps.")
                Button("Allow Screen Time access") {
                    Task {
                        do { try await authorization.requestAuthorization(for: .individual) }
                        catch { message = "Access was unavailable. You can try again here." }
                    }
                }
                if !message.isEmpty { Text(message) }
                Spacer()
            }
        }.navigationTitle("Screen time")
    }
}
