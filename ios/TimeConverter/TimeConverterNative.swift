import React
import StoreKit
import UserNotifications
import WebKit
import WidgetKit

@objc(TimeConverterNative)
class TimeConverterNative: NSObject {
  @objc static func requiresMainQueueSetup() -> Bool { false }

  @objc func constantsToExport() -> [AnyHashable: Any] {
    [
      "state": SharedState.defaults?.string(forKey: SharedState.key) ?? NSNull(),
      "locale": Locale.preferredLanguages.first ?? "en",
    ]
  }

  @objc func save(_ state: String) {
    SharedState.defaults?.set(state, forKey: SharedState.key)
    WidgetCenter.shared.reloadAllTimelines()
  }

  private var oldData: OldDataReader?

  @objc func readOldData(
    _ resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    DispatchQueue.main.async {
      self.oldData = OldDataReader { [weak self] json in
        resolve(json)
        self?.oldData = nil
      }
    }
  }

  @objc func requestReview() {
    DispatchQueue.main.async {
      let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
      if let scene = scenes.first(where: { $0.activationState == .foregroundActive }) {
        SKStoreReviewController.requestReview(in: scene)
      }
    }
  }

  @objc func scheduleReminder(
    _ at: Double,
    title: String,
    body: String,
    resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    let center = UNUserNotificationCenter.current()
    center.requestAuthorization(options: [.alert, .sound]) { granted, _ in
      guard granted else { return resolve(false) }
      let content = UNMutableNotificationContent()
      content.title = title
      content.body = body
      content.sound = .default
      let delay = max(1, at / 1000 - Date().timeIntervalSince1970)
      let request = UNNotificationRequest(
        identifier: "meeting-\(Int(at))",
        content: content,
        trigger: UNTimeIntervalNotificationTrigger(timeInterval: delay, repeats: false)
      )
      center.add(request) { error in
        if let error { reject("reminder", error.localizedDescription, error) } else { resolve(true) }
      }
    }
  }
}

/// Versions up to 1.0 showed the website in a WebView, which kept the user's cities in localStorage.
/// An empty page with the same origin can read them without a network.
private class OldDataReader: NSObject, WKNavigationDelegate {
  private let webView = WKWebView()
  private let done: (String) -> Void

  init(done: @escaping (String) -> Void) {
    self.done = done
    super.init()
    webView.navigationDelegate = self
    webView.loadHTMLString(
      "<html></html>", baseURL: URL(string: "https://time-converter-woad-iota.vercel.app/"))
  }

  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
    let script = """
      JSON.stringify({
        store: localStorage.getItem('world-time-store'),
        language: localStorage.getItem('language')
      })
      """
    webView.evaluateJavaScript(script) { value, _ in self.done(value as? String ?? "{}") }
  }
}
