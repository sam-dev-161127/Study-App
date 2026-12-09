import SwiftUI
import WidgetKit

struct FocusEntry: TimelineEntry {
    let date: Date
    let end: Date?
    let minutes: Int
}

struct FocusTimeline: TimelineProvider {
    func placeholder(in context: Context) -> FocusEntry {
        FocusEntry(date: Date(), end: nil, minutes: 25)
    }
    private func current() -> FocusEntry {
        let data = UserDefaults(suiteName: "group.org.studygate.app.widgets")
        let now = Date()
        let end = Date(timeIntervalSince1970: data?.double(forKey: "end") ?? 0)
        let minutes = data?.integer(forKey: "minutes") ?? 0
        return FocusEntry(date: now, end: end > now ? end : nil, minutes: minutes > 0 ? minutes : 25)
    }
    func getSnapshot(in context: Context, completion: @escaping (FocusEntry) -> Void) { completion(current()) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<FocusEntry>) -> Void) {
        let entry = current()
        var entries = [entry]
        if let end = entry.end { entries.append(FocusEntry(date: end, end: nil, minutes: entry.minutes)) }
        completion(Timeline(entries: entries, policy: .never))
    }
}

@main struct NGUFocusWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "NGUFocus", provider: FocusTimeline()) { entry in
            let background = Color(red: 0.13, green: 0.08, blue: 0.16)
            let content = VStack(alignment: .leading, spacing: 7) {
                Label("NGU", systemImage: "sunrise.fill").font(.headline).foregroundStyle(.yellow)
                if let end = entry.end {
                    Text(timerInterval: entry.date...end, countsDown: true).monospacedDigit().font(.title.bold())
                } else { Text("\(entry.minutes) min").font(.title.bold()) }
                Text(entry.end == nil ? "Open Focus" : "Focus session").font(.caption)
            }.foregroundStyle(.white).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            if #available(iOS 17, *) { content.containerBackground(background, for: .widget) }
            else { content.padding().background(background) }
        }
        .configurationDisplayName("NGU Focus timer")
        .description("See your session countdown and open NGU.")
        .supportedFamilies([.systemSmall,.systemMedium])
    }
}
