// Makes the project for Android or for the iPhone, each time anew, from what stands here. Nothing in the folders android and ios has to be changed by hand.
//   node tools/make.mjs android | ios
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const ROOT = new URL('../', import.meta.url), at = p => new URL(p, ROOT), read = p => fs.readFileSync(at(p), 'utf8'), write = (p, s) => { fs.mkdirSync(new URL('.', at(p)), { recursive: true }); fs.writeFileSync(at(p), s); }, gone = p => fs.rmSync(at(p), { recursive: true, force: true });
const swap = (p, pairs) => { let s = read(p); for (const [a, b] of pairs) { if (typeof a === 'string' ? !s.includes(a) : s.search(a) < 0) throw new Error(`${p}: not found: ${String(a).slice(0, 70)}`); s = s.replace(a, b); } write(p, s); };
const which = process.argv[2], conf = JSON.parse(read('capacitor.config.json')), ID = conf.appId, NAME = conf.appName, VERSION = JSON.parse(read('package.json')).version, CODE = process.env.BUILD_NUMBER || '1', keys = JSON.parse(read('www/online.json')), cap = (...a) => execFileSync(process.execPath, [new URL('node_modules/@capacitor/cli/bin/capacitor', ROOT).pathname, ...a], { cwd: ROOT, stdio: 'inherit', env: { ...process.env, CAPACITOR_TELEMETRY: '0' } });
const DARK = '#171b1d', SCHEME = 'eightskies';
if (!['android', 'ios'].includes(which)) { console.error('android or ios?'); process.exit(1); }
gone(which); cap('add', which);

/* the sign of the game: the eight worlds around the sun, drawn for a field of 64 by 64 */
const RING = [['#f0532d', 'M24.05 8.51A24.8 24.8 0 0 1 39.95 8.51L36.72 16.29A16.4 16.4 0 0 0 27.28 16.29Z'], ['#7b58d8', 'M42.99 9.77A24.8 24.8 0 0 1 54.23 21.01L46.44 24.23A16.4 16.4 0 0 0 39.77 17.56Z'], ['#2b9655', 'M55.49 24.05A24.8 24.8 0 0 1 55.49 39.95L47.71 36.72A16.4 16.4 0 0 0 47.71 27.28Z'], ['#9c7552', 'M54.23 42.99A24.8 24.8 0 0 1 42.99 54.23L39.77 46.44A16.4 16.4 0 0 0 46.44 39.77Z'], ['#ffc71c', 'M39.95 55.49A24.8 24.8 0 0 1 24.05 55.49L27.28 47.71A16.4 16.4 0 0 0 36.72 47.71Z'], ['#58b2f2', 'M21.01 54.23A24.8 24.8 0 0 1 9.77 42.99L17.56 39.77A16.4 16.4 0 0 0 24.23 46.44Z'], ['#0b93a6', 'M8.51 39.95A24.8 24.8 0 0 1 8.51 24.05L16.29 27.28A16.4 16.4 0 0 0 16.29 36.72Z'], ['#e8589f', 'M9.77 21.01A24.8 24.8 0 0 1 21.01 9.77L24.23 17.56A16.4 16.4 0 0 0 17.56 24.23Z']];
const sign = (dp, share, one) => { // dp: how large the field is, share: how much of it the ring fills
  const k = dp * share / 49.6, o = (dp - 64 * k) / 2, path = (c, d) => `<path android:fillColor="${one || c}" android:pathData="${d}"/>`, ray = a => `<group android:pivotX="32" android:pivotY="32" android:rotation="${a}">${path('#ffe2a8', 'M30.5 19h3l-0.6 3.4h-1.8z')}</group>`;
  return `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="${dp}dp" android:height="${dp}dp" android:viewportWidth="${dp}" android:viewportHeight="${dp}">\n<group android:scaleX="${k.toFixed(4)}" android:scaleY="${k.toFixed(4)}" android:translateX="${o.toFixed(3)}" android:translateY="${o.toFixed(3)}">\n${RING.map(r => path(...r)).join('\n')}\n${path('#ffe2a8', 'M32 24.6a7.4 7.4 0 1 1 0 14.8a7.4 7.4 0 1 1 0 -14.8z')}\n${[0, 45, 90, 135, 180, 225, 270, 315].map(ray).join('\n')}\n</group>\n</vector>\n`;
};

if (which === 'android') {
  const A = 'android/app/', R = A + 'src/main/res/';
  write(`${A}src/main/java/${ID.replaceAll('.', '/')}/MainActivity.java`, `package ${ID};

import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import androidx.activity.EdgeToEdge;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // the game fills the whole screen, also beside the camera; a swipe from the edge brings the bars of the phone back for a moment
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView()).setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    }
}
`);
  swap(A + 'src/main/AndroidManifest.xml', [['<application\n', '<application\n        android:appCategory="game"\n'], ['            </intent-filter>\n', `            </intent-filter>\n\n            <intent-filter>\n                <action android:name="android.intent.action.VIEW" />\n                <category android:name="android.intent.category.DEFAULT" />\n                <category android:name="android.intent.category.BROWSABLE" />\n                <data android:scheme="${SCHEME}" />\n            </intent-filter>\n`]]);
  /* icons: every phone this runs on cuts its own shape out of a drawing */
  for (const d of fs.readdirSync(at(R))) if (/^(mipmap-(?!anydpi)|drawable-(land|port|v24))/.test(d)) gone(R + d); gone(R + 'drawable/ic_launcher_background.xml'); gone(R + 'drawable/splash.png');
  write(R + 'values/ic_launcher_background.xml', `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${DARK}</color>\n</resources>\n`); write(R + 'drawable/ic_launcher_foreground.xml', sign(108, 0.58)); write(R + 'drawable/ic_launcher_monochrome.xml', sign(108, 0.50, '#ffffff')); write(R + 'drawable/ic_splash.xml', sign(288, 0.52)); write(R + 'drawable/splash.xml', `<?xml version="1.0" encoding="utf-8"?>\n<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">\n    <solid android:color="${DARK}"/>\n</shape>\n`);
  for (const n of ['ic_launcher', 'ic_launcher_round']) write(`${R}mipmap-anydpi-v26/${n}.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@color/ic_launcher_background"/>\n    <foreground android:drawable="@drawable/ic_launcher_foreground"/>\n    <monochrome android:drawable="@drawable/ic_launcher_monochrome"/>\n</adaptive-icon>\n`);
  swap(R + 'values/styles.xml', [[/<style name="AppTheme\.NoActionBar" [\s\S]*?<\/style>/, `<style name="AppTheme.NoActionBar" parent="Theme.AppCompat.NoActionBar">\n        <item name="windowActionBar">false</item>\n        <item name="windowNoTitle">true</item>\n        <item name="android:windowBackground">@color/ic_launcher_background</item>\n        <item name="android:background">@null</item>\n    </style>`], [/<style name="AppTheme\.NoActionBarLaunch"[\s\S]*?<\/style>/, `<style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">\n        <item name="windowSplashScreenBackground">@color/ic_launcher_background</item>\n        <item name="windowSplashScreenAnimatedIcon">@drawable/ic_splash</item>\n        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>\n    </style>`]]);
  /* which build this is, and who has signed it. The key is never in this project: it comes from outside, see README */
  swap(A + 'build.gradle', [[/versionCode \d+/, `versionCode ${CODE}`], [/versionName "[^"]*"/, `versionName "${VERSION}"`], [/ {4}buildTypes \{\s*release \{\n/, `    signingConfigs {\n        release {\n            if (System.getenv("KEY_FILE")) {\n                storeFile file(System.getenv("KEY_FILE"))\n                storePassword System.getenv("KEY_PASSWORD")\n                keyAlias System.getenv("KEY_NAME")\n                keyPassword System.getenv("KEY_PASSWORD")\n            }\n        }\n    }\n    buildTypes {\n        release {\n            if (System.getenv("KEY_FILE")) { signingConfig signingConfigs.release }\n`]]);
  swap('android/gradle.properties', [['-Xmx1536m', '-Xmx3072m']]);
}

if (which === 'ios') {
  const A = 'ios/App/', X = A + 'App.xcodeproj/project.pbxproj', G = keys.google && keys.google.ios;
  fs.copyFileSync(at('pictures/icon-1024.png'), at(A + 'App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')); for (const n of ['', '-1', '-2']) fs.copyFileSync(at('pictures/splash-2732.png'), at(`${A}App/Assets.xcassets/Splash.imageset/splash-2732x2732${n}.png`));
  const rgb = [1, 3, 5].map(i => (parseInt(DARK.slice(i, i + 2), 16) / 255).toFixed(4)); swap(A + 'App/Base.lproj/LaunchScreen.storyboard', [['<color key="backgroundColor" systemColor="systemBackgroundColor"/>', `<color key="backgroundColor" red="${rgb[0]}" green="${rgb[1]}" blue="${rgb[2]}" alpha="1" colorSpace="custom" customColorSpace="sRGB"/>`]]);
  /* the bars of the phone stay away, and a swipe from below has to be meant */
  swap(A + 'App/App.swift', [['                .ignoresSafeArea()\n', '                .ignoresSafeArea()\n                .statusBarHidden(true)\n                .persistentSystemOverlays(.hidden)\n                .defersSystemGestures(on: .bottom)\n']]);
  const url = s => `\t\t<dict>\n\t\t\t<key>CFBundleURLSchemes</key>\n\t\t\t<array>\n\t\t\t\t<string>${s}</string>\n\t\t\t</array>\n\t\t</dict>\n`;
  swap(A + 'App/Info.plist', [[/<key>CFBundleDisplayName<\/key>\s*<string>[^<]*<\/string>/, `<key>CFBundleDisplayName</key>\n\t<string>${NAME}</string>`], ['<string>armv7</string>', '<string>arm64</string>'], ['<key>LSRequiresIPhoneOS</key>', `<key>CFBundleURLTypes</key>\n\t<array>\n${url(SCHEME)}${G ? url(G.split('.').reverse().join('.')) : ''}\t</array>\n\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n\t<key>LSApplicationCategoryType</key>\n\t<string>public.app-category.strategy-games</string>\n\t<key>UIStatusBarHidden</key>\n\t<true/>\n\t<key>LSRequiresIPhoneOS</key>`]]);
  /* what this app keeps, in the form Apple asks for */
  const kind = k => `\t\t<dict>\n\t\t\t<key>NSPrivacyCollectedDataType</key>\n\t\t\t<string>NSPrivacyCollectedDataType${k}</string>\n\t\t\t<key>NSPrivacyCollectedDataTypeLinked</key>\n\t\t\t<true/>\n\t\t\t<key>NSPrivacyCollectedDataTypeTracking</key>\n\t\t\t<false/>\n\t\t\t<key>NSPrivacyCollectedDataTypePurposes</key>\n\t\t\t<array>\n\t\t\t\t<string>NSPrivacyCollectedDataTypePurposeAppFunctionality</string>\n\t\t\t</array>\n\t\t</dict>\n`;
  write(A + 'App/PrivacyInfo.xcprivacy', `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<dict>\n\t<key>NSPrivacyTracking</key>\n\t<false/>\n\t<key>NSPrivacyTrackingDomains</key>\n\t<array/>\n\t<key>NSPrivacyCollectedDataTypes</key>\n\t<array>\n${keys.firebase && keys.firebase.apiKey ? ['Name', 'EmailAddress', 'UserID', 'GameplayContent'].map(kind).join('') : ''}\t</array>\n\t<key>NSPrivacyAccessedAPITypes</key>\n\t<array>\n\t\t<dict>\n\t\t\t<key>NSPrivacyAccessedAPIType</key>\n\t\t\t<string>NSPrivacyAccessedAPICategoryUserDefaults</string>\n\t\t\t<key>NSPrivacyAccessedAPITypeReasons</key>\n\t\t\t<array>\n\t\t\t\t<string>CA92.1</string>\n\t\t\t</array>\n\t\t</dict>\n\t</array>\n</dict>\n</plist>\n`);
  const P = '9575E8503026840000ES0001'.replace('ES', 'E5'), Q = '9575E8513026840000ES0002'.replace('ES', 'E5'); swap(X, [['/* End PBXBuildFile section */', `\t\t${Q} /* PrivacyInfo.xcprivacy in Resources */ = {isa = PBXBuildFile; fileRef = ${P} /* PrivacyInfo.xcprivacy */; };\n/* End PBXBuildFile section */`], ['/* End PBXFileReference section */', `\t\t${P} /* PrivacyInfo.xcprivacy */ = {isa = PBXFileReference; lastKnownFileType = text.xml; path = PrivacyInfo.xcprivacy; sourceTree = "<group>"; };\n/* End PBXFileReference section */`], [/(504EC3131FED79650016851F \/\* Info\.plist \*\/,\n)/, `$1\t\t\t\t${P} /* PrivacyInfo.xcprivacy */,\n`], [/(504EC30F1FED79650016851F \/\* Assets\.xcassets in Resources \*\/,\n)/, `$1\t\t\t\t${Q} /* PrivacyInfo.xcprivacy in Resources */,\n`], [/MARKETING_VERSION = 1\.0;/g, `MARKETING_VERSION = ${VERSION};`], [/CURRENT_PROJECT_VERSION = 1;/g, `CURRENT_PROJECT_VERSION = ${CODE};`]]);
  if (keys.apple) { write(A + 'App/App.entitlements', `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<dict>\n\t<key>com.apple.developer.applesignin</key>\n\t<array>\n\t\t<string>Default</string>\n\t</array>\n</dict>\n</plist>\n`); swap(X, [[/INFOPLIST_FILE = App\/Info\.plist;/g, 'CODE_SIGN_ENTITLEMENTS = App/App.entitlements;\n\t\t\t\tINFOPLIST_FILE = App/Info.plist;']]); }
}
cap('sync', which); console.log(`${which}: ${NAME} ${VERSION} (${CODE}), ${ID}`);
