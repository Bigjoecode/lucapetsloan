# LucaPet Loan: iPhone and Android apps

The apps are thin native shells (Capacitor 8) around the live site,
https://lucapetsloan.com. Website changes reach the apps instantly, with no store update.
A new store release is only needed when something in this `mobile/` folder changes.

Inside the app, the website:
- puts ajo groups and savings first;
- hides crypto savings and swaps (they stay on the website only);
- has no loans, which stay on the website (Google needs the FCCPC letter, Apple caps loans at
  36% APR; see `ANDROID_LOANS` and `loans_on()` in `includes/functions.php`);
- opens on the sign-in page, never the marketing homepage;
- offers **Face ID / Touch ID / fingerprint unlock** (Profile → Unlock with…), asked at
  launch and after a minute in the background;
- opens links to other websites in the phone's browser, handles the Android back button,
  and shows an offline screen when there's no internet.

| | |
|---|---|
| Store name | LucaPet Ajo & Savings (LucaPet on the home screen) |
| Bundle ID / package name | `com.lucapetsloan.app` |
| Privacy policy | https://lucapetsloan.com/privacy |
| Terms | https://lucapetsloan.com/terms |
| Account deletion | https://lucapetsloan.com/delete_account (also in the app: Profile → Delete my account) |
| Support | support@lucapetsloan.com · +234 903 540 9081 |

## Before you submit: check these first

1. **Developer accounts must be in the company's name.** Apple (guideline 3.2.1) and Google
   (Financial Services policy) only accept loan and savings apps from an *organization*
   account, not an individual one. In App Store Connect check **Membership details →
   Entity type**, and in Play Console **Settings → Developer account → Account details**.
   If either is personal, change it to the registered company first. This needs a D-U-N-S
   number, which is free from Apple's D-U-N-S lookup.
2. **Google Play, only if loans are switched on in the Android app:** Play Console → **App content → Financial
   features** → declare *Personal loans*. Upload proof of your **FCCPC** (Federal
   Competition and Consumer Protection Commission) digital lending approval and your
   CBN/state lending licence. Without these, Google removes Nigerian loan apps.
3. **Loan terms must then also be shown in the app listing** (Google): minimum and maximum repayment
   period, maximum APR, and a representative example with all fees. Use the figures from
   Admin → Settings / loan products.
4. Have a lawyer review the privacy policy and terms pages before launch.

## One-time setup: Codemagic (builds both apps, no Mac needed)

1. Sign up at codemagic.io with GitHub and add the `Bigjoecode/lucapetsloan` repository.
   Codemagic reads `codemagic.yaml` from the repo root.
2. **Apple:** in App Store Connect → Users and Access → Integrations → **App Store Connect
   API** → create a key with the *App Manager* role and download the `.p8` file. In
   Codemagic → Team settings → Integrations → **Developer Portal** → add the key, and name
   it exactly `LucaPet ASC`. Codemagic then creates the signing certificate and profile
   for `com.lucapetsloan.app` automatically.
3. In App Store Connect → Apps → **+ New App**: platform iOS, name *LucaPet Ajo & Savings*,
   bundle ID `com.lucapetsloan.app` (register it first under Certificates, IDs & Profiles
   → Identifiers if it isn't listed), SKU `lucapetloan`.
4. **Android upload key:** create it once on your computer:
   ```
   "C:\Program Files\Android\Android Studio\jbr\bin\keytool" -genkeypair -v -keystore lucapet-upload.jks -alias lucapet -keyalg RSA -keysize 2048 -validity 10000
   ```
   Choose a strong password and keep the `.jks` file and password safe and backed up,
   *outside* the repository. In Codemagic → Team settings → Code signing identities →
   **Android keystores** → upload it with reference name `lucapet_upload`.
5. **Google Play:** create the app in Play Console (name *LucaPet Ajo & Savings*, App, Free).
   Enroll in **Play App Signing** when asked.
   For automatic uploads: in Google Cloud create a service account with a JSON key,
   invite it in Play Console → Users and permissions with *Release* rights, then in
   Codemagic → Environment variables add `GCLOUD_SERVICE_ACCOUNT_CREDENTIALS` (the JSON
   content, marked *secure*) in a group named `google_play`.

## Making a release

Push a tag that starts with `app-v`:
```
git tag app-v1.0.0
git push origin app-v1.0.0
```
Codemagic builds both apps. iOS goes to **TestFlight**; Android goes to the **internal
testing** track as a draft. Test on your phones, then promote it to production in each
store console.

**The very first Android upload must be manual** (Google's rule). Download the `.aab`
from the Codemagic build page and upload it in Play Console → Testing → Internal testing →
Create release. Later releases upload automatically.

## Building on this computer (Android only)

```
cd mobile
npm ci
npm run bridge                       # rebuilds ../assets/js/native.js after editing bridge/native.js
npx cap sync android
cd android && gradlew assembleDebug  # debug APK: android/app/build/outputs/apk/debug/
```
For a signed release locally, create `android/keystore.properties` (it's in `.gitignore`):
```
storeFile=C:\\path\\to\\lucapet-upload.jks
storePassword=...
keyAlias=lucapet
keyPassword=...
```
then run `gradlew bundleRelease`.

After changing `bridge/native.js`, run `npm run bridge` and deploy `assets/js/native.js`
to the website. The apps pick it up on next launch.
