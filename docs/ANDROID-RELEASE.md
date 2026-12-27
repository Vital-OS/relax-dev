# Android-App „Relax“ (Capacitor)

Stand 2026-12-27. Aus dem Code geprüft, nicht TWA.

## Was es ist
- **Capacitor 8** mit eingebetteter Web-App (`capacitor.config.json`: `webDir: dist`, kein `server.url`). Native Plugins: nur `@capacitor/app`.
- `applicationId` / Namespace: `at.vitalos.relax` — **nicht ändern**, sonst brechen Updates.
- Launcher-Name: **Relax** (`android/app/src/main/res/values/strings.xml`), Debug-Builds **Relax (Debug)**
  (`android/app/src/debug/res/values/strings.xml`). Die PWA heißt „Entspannung“ (vorher hieß auch die App so).
- Icon: Mond aus der PWA (`public/icons/icon.svg`), adaptives Icon auf dunklem Grund `#1E1E2E`.
- **Web-Build für Android** (`pnpm run build:native` = `vite build --mode native`) ist der Cloud-Build (Firestore), nicht der lokale Coach-Build (`__RELAX_CLOUD__` in `vite.config.js`).

## Bekannte Grenzen (nicht geraten, dokumentiert)
- **Google-Login im WebView:** `src/components/CloudAccess.jsx` nutzt `signInWithPopup` mit Google. Google sperrt OAuth in eingebetteten WebViews
  (`disallowed_useragent`); Anmeldung in der APK funktioniert daher voraussichtlich nicht. Dafür bräuchte es ein natives Google-Sign-in-Plugin. Nicht umgesetzt.
- Die App-Shell läuft offline (Web-Bundle steckt in der APK). Daten gibt es erst nach Login (Firestore-Offline-Cache).

## Build und Veröffentlichung
Workflow `.github/workflows/native-build.yml` (manuell: Actions → „Native Relax builds“ → Run workflow).
- Mit Secrets: `assembleRelease` + `bundleRelease`, Signatur wird mit `apksigner verify` geprüft.
- Ohne Secrets: Fallback auf Debug-APK mit Warnung im Log.
- Release `android-latest` (fester Link) enthält `relax.apk` (+ `relax.aab` nur bei Signierung):
  https://github.com/Vital-OS/relax-dev/releases/download/android-latest/relax.apk
- `versionCode` = GitHub-Run-Nummer, `versionName` = `1.0.<Run>`.
- Lokal: `cp pnpm-workspace.standalone.yaml pnpm-workspace.yaml && pnpm install`, dann `pnpm run build:android` (Debug).
  JDK 21 über `~/.gradle/gradle.properties` (`org.gradle.java.home=...`) setzen, **nicht** in `android/gradle.properties` (bricht die CI).
- Gradle-Wrapper 8.14.3 zu AGP 8.13. Gradle ≥ 9.6 ist mit AGP 8.13 unvereinbar.

## Einmalig: Keystore und Secrets
Keystore liegt lokal unter `~/.local/share/relax-signing/relax-release.jks` (Passwörter in `passwords.txt` daneben), Secrets sind gesetzt.
Neu erzeugen nur im Notfall:
```sh
keytool -genkeypair -keystore relax-release.jks -alias relax -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 relax-release.jks | gh secret set ANDROID_KEYSTORE_BASE64 -R Vital-OS/relax-dev
gh secret set ANDROID_KEYSTORE_PASSWORD -R Vital-OS/relax-dev
gh secret set ANDROID_KEY_ALIAS -R Vital-OS/relax-dev
gh secret set ANDROID_KEY_PASSWORD -R Vital-OS/relax-dev
```
Keystore und Passwörter sichern (Passwortmanager). Geht der Keystore verloren, lassen sich installierte Apps nicht mehr aktualisieren. Nie ins Repo.

Debug- und Release-signierte APKs mit gleicher `applicationId` lassen sich nicht überinstallieren; die Debug-App einmalig deinstallieren.
