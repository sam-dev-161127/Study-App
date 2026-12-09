import DeviceActivity
import ManagedSettings

final class DailyMonitor: DeviceActivityMonitor {
    override func intervalDidStart(for activity: DeviceActivityName) {
        super.intervalDidStart(for: activity)
        ManagedSettingsStore(named: .init(activity.rawValue)).clearAllSettings()
    }

    override func eventDidReachThreshold(_ event: DeviceActivityEvent.Name, activity: DeviceActivityName) {
        super.eventDidReachThreshold(event, activity: activity)
        guard let rule = DeviceActivityCenter().events(for: activity)[event] else { return }
        ManagedSettingsStore(named: .init(activity.rawValue)).shield.applications = rule.applications
    }

    override func intervalDidEnd(for activity: DeviceActivityName) {
        super.intervalDidEnd(for: activity)
        ManagedSettingsStore(named: .init(activity.rawValue)).clearAllSettings()
    }
}
