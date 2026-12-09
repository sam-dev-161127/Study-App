import SwiftUI
import DeviceActivity
import FamilyControls
import ManagedSettings

@main
struct AppUsageExtension: DeviceActivityReportExtension {
    var body: some DeviceActivityReportScene {
        AppUsageScene { AppRanking(rows: $0) }
    }
}

struct AppUsageRow: Identifiable {
    let id: ApplicationToken
    let duration: TimeInterval
}

/// Combine the same application across the selected days before ranking it.
struct AppUsageScene: DeviceActivityReportScene {
    let context = DeviceActivityReport.Context("NGU app usage")
    let content: ([AppUsageRow]) -> AppRanking

    func makeConfiguration(representing data: DeviceActivityResults<DeviceActivityData>) async -> [AppUsageRow] {
        var totals: [ApplicationToken: TimeInterval] = [:]
        for await device in data {
            for await segment in device.activitySegments {
                for await category in segment.categories {
                    for await app in category.applications {
                        if let token = app.application.token, app.totalActivityDuration > 0 {
                            totals[token, default: 0] += app.totalActivityDuration
                        }
                    }
                }
            }
        }
        return totals.map { AppUsageRow(id: $0.key, duration: $0.value) }
            .sorted { $0.duration > $1.duration }
    }
}

struct AppRanking: View {
    let rows: [AppUsageRow]
    var body: some View {
        if rows.isEmpty {
            Text("No app usage is available for this period.")
        } else {
            List(rows) { row in
                HStack {
                    Label(row.id)
                    Spacer()
                    Text(Duration.seconds(row.duration).formatted(.units(allowed: [.hours, .minutes, .seconds], width: .abbreviated, maximumUnitCount: 2)))
                        .monospacedDigit()
                }
            }
        }
    }
}
