# Eight Skies as an app

The app is the same game as on the website, without the browser around it. Nothing is written twice: the tools here take the page out of `../docs`, add the part that talks to the phone (`native.js`), and make one project for Android and one for the iPhone.

GitHub builds it. Every change in this folder starts the workflow **App** (`.github/workflows/app.yml`). It

1. builds the Android file and puts it on the page **Releases** of this project,
2. starts the game on a made-up Android phone and a made-up iPhone, lets it show itself, and puts pictures of that next to the file (`look.zip`),
3. checks that it can also be built for a real iPhone.

| Here | What it is |
| --- | --- |
| `capacitor.config.json` | Name and number of the app: `io.github.deepainsain.eightskies`. Once it has been in a store, this number can never be changed |
| `package.json` | The version that people see. Raise it before every release |
| `native.js` | What a phone does differently: back key, sharing, signing in, a second copy of the progress |
| `tools/` | `www.mjs` collects the page, `make.mjs` makes the projects, `check.js` is the tour for test builds |
| `pictures/` | Icon and opening picture |
| `store/` | Texts and pictures for both stores, ready to copy |

To build it on your own computer you need Node 24, and Android Studio or, on a Mac, Xcode:

```
npm ci
npm run android     # then open the folder android in Android Studio
npm run ios         # then open ios/App/App.xcodeproj in Xcode
```

## Google Play

1. **Open a developer account** at [play.google.com/console](https://play.google.com/console). It costs 25 US dollars, once. Google checks who you are with an official document, and that you can use a real Android phone.
2. **Make the key** with which every version is signed. Keep the file and its password in a safe place: updates only work with the same key.

   ```
   keytool -genkeypair -v -storetype PKCS12 -keystore eight-skies.p12 -alias eightskies -keyalg RSA -keysize 4096 -validity 10000
   ```

3. **Give the key to GitHub**, where nobody can read it again: in this project under Settings, Secrets and variables, Actions, add three secrets.
   - `ANDROID_KEY`: the file as text (`base64 -w0 eight-skies.p12`)
   - `ANDROID_KEY_PASSWORD`: its password
   - `ANDROID_KEY_NAME`: `eightskies`
4. **Run the workflow App** once more. There is now a second file under Releases, `eight-skies.aab`. That is the one for the store.
5. **Create the app in the Play Console**, copy the texts from `store/google-play.md`, and add the pictures.
6. **Test it first.** A new personal account has to run a closed test: at least 12 people who take part for 14 days without a break. After that you can ask for the release to everybody.

## App Store

1. **Join the Apple Developer Program** at [developer.apple.com/programs](https://developer.apple.com/programs/). It costs 99 US dollars a year. Your legal name stands under the app.
2. In App Store Connect, **create the app** with the number `io.github.deepainsain.eightskies`, and copy the texts from `store/app-store.md`.
3. Still there, under Users and Access, Integrations, **make a key for the App Store Connect API** with the role Admin. Add four secrets to this project:
   - `APPLE_KEY`: the content of the file `AuthKey_….p8`
   - `APPLE_KEY_ID`, `APPLE_ISSUER`: both stand next to the key
   - `APPLE_TEAM`: the number of your team, under Membership
4. **Run the workflow App Store** (`.github/workflows/app-store.yml`) by hand. It builds the app, signs it and sends it in. No Mac is needed.
5. Try it with TestFlight on your own iPhone, then send it to review.

## Signing in with Google

The game is ready for it. It needs a project of yours at Firebase, which is free for a game of this size and asks for no payment details.

1. At [console.firebase.google.com](https://console.firebase.google.com) **create a project**. Analytics can stay off.
2. **Authentication**: switch on Google. Under Settings, Authorized domains, add `deepain-sain.github.io`.
3. **Firestore Database**: create one, and replace its rules with the text in [`firestore.rules`](firestore.rules).
4. In the settings of the project **add a web app**. Copy `apiKey` and `projectId` into `../docs/online.json`.
5. In the Google Cloud console of the same project, under APIs and services, Credentials, open the **web client** that Firebase has made. Add `https://deepain-sain.github.io` as an authorized JavaScript origin and `https://deepain-sain.github.io/eight-skies/`, with the slash at the end, as an authorized redirect URI: iPhones sign in without a second window, and come back to that address. Then copy its client ID into `online.json` as `google.web`.
6. For the Android app, add an Android app to the Firebase project with the number `io.github.deepainsain.eightskies` and the SHA-1 and SHA-256 of your key. For the version in the store, add those of Google's signing key as well: they stand in the Play Console under App integrity. Then set `"android": true` under `google` in `online.json`: only now does the app show the button. The file for trying out never does, because it is signed with a new key every time.
7. For the iPhone app, add an iPhone app with the same number, and copy its client ID into `online.json` as `google.ios`. Apple asks for its own way to sign in next to Google's. Switch on Apple in Firebase too, and set `"apple": true`.

None of the values in `online.json` is a secret. What protects the progress of the players are the rules in `firestore.rules`.
