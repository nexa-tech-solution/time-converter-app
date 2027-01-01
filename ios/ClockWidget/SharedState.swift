import Foundation

/// Written by the app, read by the widget. Compiled into both targets.
enum SharedState {
  static let defaults = UserDefaults(suiteName: "group.com.nexa.timeconverter")
  static let key = "state"
}
