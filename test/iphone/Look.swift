// What a hand would do on the made-up iPhone: open the game, sign in, and look whether it
// has worked. First in the browser, then from the Home Screen.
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
      rest(0.4)
    } while Date() < end
    return nil
  }
  @discardableResult func tap(_ a: XCUIApplication, _ names: [String], _ wait: Double = 4) -> Bool {
    if let e = find(a, names, wait) { note("tap " + (e.label.isEmpty ? e.identifier : e.label)); e.tap(); return true }
    note("not there: " + names.joined(separator: ", ")); return false
  }
  func touch(_ x: Double, _ y: Double) { home.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)).tap() }

  func toHome() -> Bool {
    if !tap(safari, ["ShareButton", "Share"], 3) { tap(safari, ["MoreMenuButton", "More", "PageFormatMenuButton", "Page Menu"], 3); rest(1.5); tap(safari, ["Share", "ShareButton"], 4) }
    rest(3); shot("h1-share"); dump(safari, "h1-share")
    for i in 0..<6 {
      if tap(safari, ["Add to Home Screen"], 1.5) { break }
      if i == 2 { tap(safari, ["View More", "More"], 1) }
      safari.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.85)).press(forDuration: 0.05, thenDragTo: safari.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.4))); rest(1)
    }
    rest(3); shot("h2-add"); dump(safari, "h2-add"); let ok = tap(safari, ["Add"], 6); rest(4); return ok
  }
  /// the icon is on one of the pages of the Home Screen: turn them until it lies there
  func open(_ name: String) -> Bool {
    XCUIDevice.shared.press(.home); rest(2); XCUIDevice.shared.press(.home); rest(2)
    for _ in 0..<4 {
      let i = home.icons[name].firstMatch, f = i.exists ? i.frame : .zero, s = home.frame
      if f.width > 10 && f.midX > 0 && f.midX < s.width { touch(f.midX / s.width, f.midY / s.height); return true }
      home.swipeLeft(); rest(1.5)
    }
    shot("no-icon"); dump(home, "no-icon"); return false
  }

  /// from the title to the menu. The page loads for a while, and a tap on the picture in front of it does nothing
  func start(_ a: XCUIApplication, _ there: String) -> Bool {
    let end = Date().addingTimeInterval(200)
    while Date() < end { if find(a, [there], 1) != nil { return true }; tap(a, ["xmark.circle.fill"], 0.5); tap(a, ["Start"], 4); rest(4) } /* Safari likes to put a hint in front of it */
    return false
  }
  /// from the title of the game to "Your account"
  func signIn(_ a: XCUIApplication, _ n: String) {
    shot(n + "0-title"); XCTAssert(start(a, "Sign in"), "the game did not come up"); shot(n + "1-menu")
    XCTAssert(tap(a, ["Sign in"], 20), "nowhere to sign in"); rest(3); shot(n + "2-card"); dump(a, n + "2-card")
    XCTAssert(tap(a, ["Sign in with Google"], 20), "no button"); there(a, "Go on", 90, "the page of Google is not there"); shot(n + "3-google")
    /* somebody who changes their mind first */
    if tap(a, n == "b" ? ["BackButton", "Back"] : ["Close", "Done"], 5) { rest(6); shot(n + "4-mind"); XCTAssert(start(a, "Sign in"), "the game did not come up again"); if find(a, ["Sign in with Google"], 2) == nil { tap(a, ["Sign in"], 20); rest(3) }; XCTAssert(tap(a, ["Sign in with Google"], 20), "no button after coming back"); there(a, "Go on", 90, "the page of Google is not there the second time") }
    tap(a, ["Go on"], 5); rest(2); shot(n + "5-back"); there(a, "Your account", 150, "not signed in"); rest(2); shot(n + "6-in"); dump(a, n + "6-in")
  }
  /// how long it takes until something is on the screen
  func there(_ a: XCUIApplication, _ name: String, _ most: Double, _ why: String) { let t = Date(), ok = find(a, [name], most) != nil; note(String(format: "%@ after %.1f s%@", name, Date().timeIntervalSince(t), ok ? "" : ": NOT THERE")); XCTAssert(ok, why) }

  func test0Light() throws {
    continueAfterFailure = true; try? FileManager.default.createDirectory(atPath: out, withIntermediateDirectories: true)
    safari.activate(); rest(4); note("---- a light page"); for (n, wait) in [("l1", 2.0), ("l2", 30.0)] { XCTAssert(tap(safari, ["Leave"], 60), "no light page"); there(safari, "Go on", 60, "it does not leave"); rest(wait); tap(safari, ["Go on"], 5); there(safari, "Here again", 60, "it does not come back"); shot(n) }
  }
  func test1Browser() throws {
    continueAfterFailure = true; try? FileManager.default.createDirectory(atPath: out, withIntermediateDirectories: true)
    safari.activate(); rest(6); note("---- in the browser"); tap(safari, ["Continue", "Not Now", "Close"], 2); signIn(safari, "b")
  }
  func test2Home() throws {
    continueAfterFailure = true; note("---- from the Home Screen"); safari.activate(); rest(4); tap(safari, ["xmark.circle.fill"], 2) /* the game is still open from before */; XCTAssert(toHome(), "it could not be put on the Home Screen")
    guard open("Eight Skies") else { XCTFail("no icon"); return }; signIn(web, "w"); web.terminate(); rest(2)
    note("---- once more from the Home Screen"); guard open("Eight Skies") else { XCTFail("no icon"); return }; XCTAssert(start(web, "Saved"), "no longer signed in"); shot("x1-again")
  }
}
