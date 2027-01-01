# Time Converter

React Native app (iOS and Android): compare world time, find the best meeting hour, share it, get reminded, and see your cities in a home screen widget. It works offline; only the ad banner needs a network.

| Path | What it does |
|---|---|
| `App.tsx` | Loads settings, shared header, mode switch, ad banner |
| `src/Classic.tsx` | Default mode, same look as the website |
| `src/Planner.tsx` | Optional mode: find a meeting hour, share it, set a reminder |
| `src/prefs.ts` | Saved settings. Also imports the cities of people upgrading from the WebView version |
| `src/classic-text.ts` | Website wording for the classic mode |
| `src/time.ts` | All time zone math, tested in `__tests__/time.test.ts` |
| `src/timezone-data.ts` | City list. Same file as `src/lib/timezone-data.ts` in the web repo |
| `src/i18n.ts` | Other text, in 10 languages |
| `src/share.ts` | Share message and the web link (`SITE_URL`). The Share button is hidden until the website's `/meet` page is live: set `SHARE_ENABLED` to `true` |
| `src/native.ts` | Bridge to native code: saved settings, widget refresh, reminders, review prompt |
| `ios/ClockWidget/` | iOS widget (WidgetKit). Gets its data through the App Group `group.com.nexa.timeconverter` |
| `android/.../ClockWidget.kt` | Android widget |
| `docs/store-listing.md` | App Store and Google Play text |

## Run

```sh
npm install
cd ios && pod install && cd ..
npm run ios      # or: npm run android
npm test
```

## exFAT disks

macOS writes `._*` files on exFAT disks and Gradle fails on them (`InstrumentationAnalysisTransform`). Build Android from a folder on an APFS disk, such as the internal one.
