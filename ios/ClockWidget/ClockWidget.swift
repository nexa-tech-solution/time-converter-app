import SwiftUI
import WidgetKit

struct Zone: Decodable, Identifiable {
  let id: String
  let city: String
  let flag: String
}

struct WidgetState: Decodable {
  let widget: [Zone]
  let h24: Bool
  /// Language picked in the app; nil follows the device.
  let lang: String?

  /// Shown until the app has been opened once, and in the widget gallery.
  static let sample = WidgetState(
    widget: [
      Zone(id: "America/New_York", city: "New York", flag: "🇺🇸"),
      Zone(id: "Europe/London", city: "London", flag: "🇬🇧"),
      Zone(id: "Asia/Tokyo", city: "Tokyo", flag: "🇯🇵"),
    ],
    h24: true,
    lang: nil
  )

  static func load() -> WidgetState {
    guard let json = SharedState.defaults?.string(forKey: SharedState.key),
      let state = try? JSONDecoder().decode(WidgetState.self, from: Data(json.utf8))
    else { return sample }
    return state
  }
}

struct ClockEntry: TimelineEntry {
  let date: Date
  let state: WidgetState
}

struct ClockProvider: TimelineProvider {
  func placeholder(in context: Context) -> ClockEntry {
    ClockEntry(date: Date(), state: .sample)
  }

  func getSnapshot(in context: Context, completion: @escaping (ClockEntry) -> Void) {
    completion(ClockEntry(date: Date(), state: .load()))
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<ClockEntry>) -> Void) {
    let state = WidgetState.load()
    let minute = Calendar.current.dateInterval(of: .minute, for: Date())!.start
    // One entry per minute for two hours, then iOS asks again.
    let entries = (0..<120).map {
      ClockEntry(date: minute.addingTimeInterval(Double($0) * 60), state: state)
    }
    completion(Timeline(entries: entries, policy: .atEnd))
  }
}

extension Color {
  init(light: UInt32, dark: UInt32) {
    self.init(
      UIColor { traits in
        let hex = traits.userInterfaceStyle == .dark ? dark : light
        return UIColor(
          red: CGFloat(hex >> 16 & 0xff) / 255,
          green: CGFloat(hex >> 8 & 0xff) / 255,
          blue: CGFloat(hex & 0xff) / 255,
          alpha: 1)
      })
  }

  // Same palette as the app.
  static let ink = Color(light: 0x10324A, dark: 0xECF9FD)
  static let soft = Color(light: 0x557287, dark: 0x9EC1D2)
  static let accent = Color(light: 0x0F766E, dark: 0x5EEAD4)
  static let line = Color(light: 0xC9E2E0, dark: 0x2E4F66)
  static let sun = Color(light: 0xE39A1F, dark: 0xF5C562)
  static let moon = Color(light: 0x6B7FB5, dark: 0xA9BBEC)
  static let top = Color(light: 0xFBFEFE, dark: 0x14374D)
  static let bottom = Color(light: 0xDDF2EF, dark: 0x0A1B2B)
}

extension Font {
  static func app(_ size: CGFloat, medium: Bool = false) -> Font {
    .custom(medium ? "DMSans-Medium" : "DMSans-Regular", size: size)
  }
}

/// One city at the moment of a timeline entry.
struct Clock {
  let zone: Zone
  let time: String
  /// "AM" or "PM", empty in 24h.
  let period: String
  let date: String
  let isVietnamese: Bool
  let isNight: Bool
  /// Calendar days ahead of the home city: "+1", "-1" or empty.
  let dayShift: String

  init(_ zone: Zone, home: Zone, entry: ClockEntry) {
    func format(_ pattern: String, _ id: String, _ locale: String = "en_US_POSIX") -> String {
      let f = DateFormatter()
      f.locale = Locale(identifier: locale)
      f.timeZone = TimeZone(identifier: id)
      if locale == "en_US_POSIX" { f.dateFormat = pattern } else { f.setLocalizedDateFormatFromTemplate(pattern) }
      return f.string(from: entry.date)
    }
    func day(_ id: String) -> Int {
      let offset = TimeZone(identifier: id)?.secondsFromGMT(for: entry.date) ?? 0
      return Int(((entry.date.timeIntervalSince1970 + Double(offset)) / 86400).rounded(.down))
    }
    self.zone = zone
    time = format(entry.state.h24 ? "HH:mm" : "h:mm", zone.id)
    period = entry.state.h24 ? "" : format("a", zone.id)
    let lang = entry.state.lang ?? Locale.preferredLanguages.first ?? "en"
    date = format("EEEdMMM", zone.id, lang)
    isVietnamese = lang.hasPrefix("vi")
    let hour = Int(format("H", zone.id)) ?? 12
    isNight = hour >= 18 || hour < 5
    let shift = day(zone.id) - day(home.id)
    dayShift = shift == 0 ? "" : shift > 0 ? "+\(shift)" : "\(shift)"
  }
}

struct TimeText: View {
  let clock: Clock
  let size: CGFloat

  var body: some View {
    HStack(alignment: .firstTextBaseline, spacing: 2) {
      Text(clock.time).font(.app(size, medium: true)).monospacedDigit()
      if !clock.period.isEmpty {
        Text(clock.period).font(.app(size * 0.45 + 2, medium: true)).foregroundColor(.soft)
      }
    }
    .foregroundColor(.ink)
    .lineLimit(1)
  }
}

struct HomeClock: View {
  let clock: Clock
  let size: CGFloat

  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      Text("\(clock.zone.flag) \(clock.zone.city)")
        .font(.app(13, medium: true))
        .foregroundColor(.accent)
      TimeText(clock: clock, size: size)
      Text(clock.date)
        // DM Sans lacks Vietnamese letters such as the one in "Thứ".
        .font(clock.isVietnamese ? .custom("BeVietnamPro-Regular", size: 12) : .app(12))
        .foregroundColor(.soft)
    }
    .lineLimit(1)
    .minimumScaleFactor(0.6)
    .accessibilityElement(children: .combine)
  }
}

struct CityRow: View {
  let clock: Clock
  var showsFlag = true

  var body: some View {
    HStack(spacing: 5) {
      if showsFlag { Text(clock.zone.flag).font(.system(size: 14)) }
      Text(clock.zone.city).font(.app(13)).foregroundColor(.ink).lineLimit(1)
      Spacer(minLength: 2)
      if !clock.dayShift.isEmpty {
        Text(clock.dayShift).font(.app(10, medium: true)).foregroundColor(.soft)
      }
      TimeText(clock: clock, size: 15).layoutPriority(1)
      Image(systemName: clock.isNight ? "moon.fill" : "sun.max.fill")
        .font(.system(size: 10))
        .foregroundColor(clock.isNight ? .moon : .sun)
        .frame(width: 13)
        .accessibilityHidden(true)
    }
    .minimumScaleFactor(0.75)
    .accessibilityElement(children: .combine)
  }
}

struct ClockView: View {
  @Environment(\.widgetFamily) private var environmentFamily
  let entry: ClockEntry
  var family: WidgetFamily?

  var body: some View {
    // The app always saves at least the home city.
    if let home = entry.state.widget.first {
      let clocks = entry.state.widget.map { Clock($0, home: home, entry: entry) }
      layout(home: clocks[0], others: Array(clocks.dropFirst()))
    }
  }

  @ViewBuilder private func layout(home: Clock, others: [Clock]) -> some View {
    switch family ?? environmentFamily {
    case .systemSmall:
      VStack(alignment: .leading, spacing: 6) {
        HomeClock(clock: home, size: 34)
        Spacer(minLength: 0)
        rows(others.prefix(2), spacing: 5, showsFlag: false)
      }
    case .systemMedium:
      HStack(spacing: 14) {
        HomeClock(clock: home, size: 42)
          .frame(maxWidth: 124, alignment: .leading)
        if !others.isEmpty {
          Rectangle().fill(Color.line).frame(width: 1)
          rows(others.prefix(4), spacing: 9)
        }
      }
    case .systemLarge:
      VStack(alignment: .leading, spacing: 14) {
        HomeClock(clock: home, size: 54)
        Rectangle().fill(Color.line).frame(height: 1)
        rows(others.prefix(8), spacing: 12)
        Spacer(minLength: 0)
      }
    default:
      lockScreen([home] + others.prefix(2))
    }
  }

  private func rows(_ clocks: ArraySlice<Clock>, spacing: CGFloat, showsFlag: Bool = true)
    -> some View
  {
    VStack(spacing: spacing) {
      ForEach(clocks, id: \.zone.id) { CityRow(clock: $0, showsFlag: showsFlag) }
    }
  }

  // iOS draws the Lock Screen in one color, so no palette here.
  private func lockScreen(_ clocks: [Clock]) -> some View {
    VStack(spacing: 1) {
      ForEach(clocks, id: \.zone.id) { clock in
        HStack {
          Text(clock.zone.city).font(.caption).lineLimit(1)
          Spacer(minLength: 2)
          Text([clock.time, clock.period].joined(separator: " ").trimmingCharacters(in: .whitespaces))
            .font(.caption.bold())
            .monospacedDigit()
            .layoutPriority(1)
        }
        .accessibilityElement(children: .combine)
      }
    }
  }
}

extension View {
  @ViewBuilder func widgetBackground() -> some View {
    let gradient = LinearGradient(
      colors: [.top, .bottom], startPoint: .topLeading, endPoint: .bottomTrailing)
    if #available(iOS 17.0, *) {
      containerBackground(gradient, for: .widget)
    } else {
      padding().frame(maxWidth: .infinity, maxHeight: .infinity).background(gradient)
    }
  }
}

@main
struct ClockWidget: Widget {
  private var families: [WidgetFamily] {
    let home: [WidgetFamily] = [.systemSmall, .systemMedium, .systemLarge]
    if #available(iOS 16.0, *) { return home + [.accessoryRectangular] }
    return home
  }

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "ClockWidget", provider: ClockProvider()) { entry in
      ClockView(entry: entry).widgetBackground()
    }
    .configurationDisplayName("Time Converter")
    .description("Your cities at a glance.")
    .supportedFamilies(families)
  }
}
