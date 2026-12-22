# Installation

## Requirements

| Tool | Version | Notes |
| --- | --- | --- |
| Node.js | 20 LTS or 22 LTS | `node -v` |
| npm | 10+ | ships with Node |
| JDK | 17 | required by the Android Gradle plugin |
| Android Studio | current | SDK Platform 35, Build-Tools, platform-tools |
| Git | any recent | |

ViroReact is a native module: **Expo Go cannot run this app.** You need a development build
(`npx expo run:android`).

## Windows, step by step

1. **Node.js** — install the LTS from <https://nodejs.org>, or with winget:
   ```powershell
   winget install OpenJS.NodeJS.LTS
   ```
   Use **nvm-windows** if you keep several Node versions: <https://github.com/coreybutler/nvm-windows>.

2. **Git** — `winget install Git.Git`. In Git Bash or PowerShell:
   ```powershell
   git config --global core.autocrlf input
   ```

3. **JDK 17** — `winget install EclipseAdoptium.Temurin.17.JDK`, then set:
   ```powershell
   setx JAVA_HOME "C:\Program Files\Eclipse Adoptium\jdk-17.0.x-hotspot"
   ```

4. **Android Studio** — install it, then in *SDK Manager* add *Android SDK Platform 35*,
   *Android SDK Build-Tools*, *Android SDK Platform-Tools* and *Android SDK Command-line Tools*.
   Create an emulator with **Google Play** and **API 30+** (ARCore needs Google Play services).

5. **Environment variables**:
   ```powershell
   setx ANDROID_HOME "%LOCALAPPDATA%\Android\Sdk"
   setx PATH "%PATH%;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\emulator"
   ```
   Open a new terminal and check `adb devices`.

6. **The project**:
   ```powershell
   git clone https://github.com/bilalbajou/mathspace-ar.git
   cd mathspace-ar
   npm install
   npx expo prebuild --platform android
   npm run android
   ```

7. **Path length** — Windows still breaks long paths. Enable long paths
   (`git config --system core.longpaths true`, and the *Enable Win32 long paths* policy) or clone
   into `C:\dev\mathspace-ar`.

## macOS / Linux

Same steps with the platform equivalents: JDK 17 (`brew install --cask temurin@17`), Android Studio,
`export ANDROID_HOME=$HOME/Library/Android/sdk`, then `npm install && npx expo prebuild --platform android && npm run android`.

## First-run checks

```bash
npx expo-doctor        # dependency and config health
npx tsc --noEmit       # types
npm test               # jest
```

## AR on a device

ARCore needs a real phone or a Google Play emulator image with AR support. On the phone, install the
development build, open a module, tap **Enter AR**, and grant the camera permission. If ARCore is
missing, the app says so on the home screen instead of failing inside the AR screen.

## Common problems

| Symptom | Cause | Fix |
| --- | --- | --- |
| `SDK location not found` | `ANDROID_HOME` unset | set it, reopen the terminal |
| Gradle fails on JDK 21+ | wrong JDK | point `JAVA_HOME` at JDK 17 |
| `Unable to resolve @reactvision/react-viro` | app started in Expo Go | use `npm run android` |
| Settings says AR is `Not in this build` | Expo Go, or a build without the Viro native modules | `npx expo prebuild --platform android`, then `npm run android` |
| AR screen is black | emulator without ARCore | use a physical device |
| Metro cache after dependency change | stale cache | `npx expo start -c` |
