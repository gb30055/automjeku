# AutoMjeku

Mobile app that helps drivers in Kosovo understand what is wrong with their car, in Albanian, before they visit a mechanic.

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go on your phone. Bluetooth scanning (coming next) needs a development build: `npx expo run:ios` or `npx expo run:android`.

## Checks

```bash
npm run typecheck
npm run lint
npm test
```

## Structure

- `src/app/` screens (Expo Router)
- `src/data/codes.ts` offline fault-code database in Albanian
- `src/lib/` code lookup and saved car
- `src/components/` shared UI
