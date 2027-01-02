// What a hand would do on the made-up iPhone: put the page on the Home Screen, open it
// from there, and go through every way of leaving it for another address and coming back.
import XCTest

final class Look: XCTestCase {
  let web = XCUIApplication(bundleIdentifier: "com.apple.webapp")
  let home = XCUIApplication(bundleIdentifier: "com.apple.springboard")
  let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
  let out = "/tmp/look/"

  func note(_ s: String) {
    print("[look] " + s); let f = out + "steps.txt", d = (s + "\n").data(using: .utf8)!
    if let h = FileHandle(forWritingAtPath: f) { h.seekToEndOfFile(); h.write(d); h.closeFile() } else { try? d.write(to: URL(fileURLWithPath: f)) }
  }
  func shot(_ n: String) { try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: out + n + ".png")); note("picture " + n) }
  func dump(_ a: XCUIApplication, _ n: String) { try? a.debugDescription.data(using: .utf8)!.write(to: URL(fileURLWithPath: out + n + ".txt")) }
  func rest(_ s: Double) { Thread.sleep(forTimeInterval: s) }

  /// the first thing on the screen with one of these names
  func find(_ a: XCUIApplication, _ names: [String], _ wait: Double = 4) -> XCUIElement? {
    let end = Date().addingTimeInterval(wait)
    repeat {
      for n in names {
        let e = a.descendants(matching: .any).matching(NSPredicate(format: "label ==[c] %@ OR identifier ==[c] %@", n, n)).firstMatch
        if e.exists && e.isHittable { return e }
      }
      rest(0.3)
    } while Date() < end
    return nil
  }
  func tap(_ a: XCUIApplication, _ names: [String], _ wait: Double = 4) -> Bool {
    if let e = find(a, names, wait) { note("tap " + (e.label.isEmpty ? e.identifier : e.label)); e.tap(); return true }
    note("not there: " + names.joined(separator: ", ")); return false
  }
  func touch(_ x: Double, _ y: Double) { home.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)).tap() }

  func toHome(_ name: String) -> Bool {
    safari.activate(); rest(6); shot("01-safari"); dump(safari, "01-safari")
    _ = tap(safari, ["Continue", "Not Now", "Close"], 2)
    if !tap(safari, ["ShareButton", "Share"], 3) { _ = tap(safari, ["MoreMenuButton", "More", "PageFormatMenuButton", "Page Menu"], 3); rest(1.5); shot("02-more"); dump(safari, "02-more"); _ = tap(safari, ["Share", "ShareButton"], 4) }
    rest(3); shot("03-share"); dump(safari, "03-share")
    for i in 0..<6 {
      if tap(safari, ["Add to Home Screen"], 1.5) { break }
      if i == 1 { _ = tap(safari, ["View More", "More"], 1) }
      safari.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.85)).press(forDuration: 0.05, thenDragTo: safari.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.4))); rest(1); shot("04-down\(i)")
    }
    rest(3); shot("05-add"); dump(safari, "05-add"); let ok = tap(safari, ["Add"], 6); rest(4); shot("06-added"); return ok
  }
  func open(_ name: String) -> Bool {
    XCUIDevice.shared.press(.home); rest(1.5)
    for _ in 0..<4 { let i = home.icons[name].firstMatch; if i.exists && i.isHittable { i.tap(); rest(4); return true }; home.swipeLeft(); rest(1) }
    shot("no-icon"); dump(home, "no-icon"); return false
  }

  func testEveryWay() throws {
    continueAfterFailure = true
    try? FileManager.default.createDirectory(atPath: out, withIntermediateDirectories: true)
    XCTAssert(toHome("Probe"), "it could not be put on the Home Screen")
    for (i, at) in [(0.25, 0.22), (0.75, 0.22), (0.25, 0.52), (0.75, 0.52), (0.25, 0.82), (0.75, 0.82)].enumerated() {
      let n = "\(i + 1)"; note("---- way " + n); guard open("Probe") else { XCTFail("no icon"); return }
      shot("w" + n + "a"); touch(at.0, at.1); rest(6); shot("w" + n + "b"); dump(web, "w" + n + "b")
      if i < 3 { touch(0.5, 0.55); rest(6); shot("w" + n + "c"); dump(web, "w" + n + "c"); _ = tap(web, ["Done", "Close"], 2); rest(2); shot("w" + n + "d") }
      web.terminate(); rest(1)
    }
  }
}
