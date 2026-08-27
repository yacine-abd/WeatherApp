# WeatherApp Complete

A React Native / Expo weather app with:

- Live city search and GPS location
- Current weather, hourly forecast and 5-day forecast
- Temperature chart without SVG dependencies
- Favorites and recent searches persisted with AsyncStorage
- Offline last-good-weather cache
- Light / Dark / System themes
- Celsius / Fahrenheit
- English / French / Arabic UI text
- Local weather notifications
- Optional Node/Express backend with short in-memory caching
- EAS profiles for development APK, preview APK and production AAB

## Install app dependencies

From the app folder:

```powershell
npx.cmd expo install expo-location @react-native-async-storage/async-storage expo-notifications
```

Then:

```powershell
npx.cmd expo start -c
```

## Optional backend

```powershell
cd server
npm.cmd install
npm.cmd start
```

Then expose the server to the phone using your PC LAN IP:

```powershell
$env:EXPO_PUBLIC_API_URL="http://YOUR-PC-LAN-IP:3000"
```

The current app bundle is configured to use Open-Meteo directly; the backend is included as the next-stage architecture and can be wired by changing the API service.

## EAS builds

```powershell
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile production
```

Preview produces an APK for direct installation; production produces an Android App Bundle for store distribution.

## Use the optional backend

The app service supports `EXPO_PUBLIC_API_URL`. Set it before starting Expo:

```powershell
$env:EXPO_PUBLIC_API_URL="http://YOUR-PC-LAN-IP:3000"
npx.cmd expo start -c
```

The Node server provides `/health`, `/geocode`, and `/weather` and adds a short in-memory cache.

Local notifications are supported in Expo Go; remote push notifications on Android require a development build according to Expo's notifications documentation.
