# WeatherApp Full Stack Backend

## 1. Install SecureStore in the Expo app

```powershell
cd C:\Users\microstar\Desktop\WeatherApp
npx.cmd expo install expo-secure-store
```

Copy `client-services/backendApi.js` into your project, for example:

```text
services/backendApi.js
```

## 2. Start the backend

```powershell
cd C:\Users\microstar\Desktop\WeatherApp\server
npm.cmd install
Copy-Item .env.example .env
notepad .env
npm.cmd run dev
```

Use a strong `JWT_SECRET` in `.env`.

Test:

```text
http://localhost:3000/health
```

## 3. Connect the phone to the backend

Find your PC IPv4:

```powershell
ipconfig
```

Example:

```text
192.168.1.68
```

In the project root:

```powershell
$env:EXPO_PUBLIC_API_URL="http://192.168.1.68:3000"
npx.cmd expo start -c
```

The phone and PC must be on the same Wi-Fi network.

## API

Public:
- GET `/health`
- POST `/api/auth/register`
- POST `/api/auth/login`

Authenticated:
- GET `/api/me`
- GET `/api/sync`
- PUT `/api/profile`
- PUT `/api/favorites`
- PUT `/api/recent`
- PUT `/api/settings`
- GET `/api/geocode?name=Setif`
- GET `/api/weather?latitude=36.19&longitude=5.41`

## Important production note

This version uses a JSON file database so it is easy to run locally on Windows. It is not the final production architecture. Before deploying publicly, move user data to PostgreSQL/Supabase/Neon, use HTTPS, rate limiting, secure secrets, email verification, password reset, and proper session/refresh-token management.
