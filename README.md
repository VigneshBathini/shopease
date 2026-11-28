# ShopEase

ShopEase is a mobile-first shopping demo built with Expo and React Native. It uses the [DummyJSON Products API](https://dummyjson.com/docs/products) for product data and Expo Router for navigation.

## Features

- Browse products by category, search by title, sort results, and load more products as you scroll.
- View product images in a carousel, descriptions, ratings, brand and policy details, and customer reviews.
- Add products to a persistent cart with quantity controls and minimum quantity and stock checks.
- View discounted prices and a cart breakdown of original price, discount, and subtotal.
- Save favourites locally, then search, sort, remove, or add them to the cart.
- Animated skeleton loading states and scroll-aware Discover filters and tab bar.

## Requirements

- Node.js and npm
- Expo-compatible Android or iOS development environment, or Expo Go for supported features

## Run locally

```bash
npm install
npm start
```

Use the Expo CLI prompts to open the app on a device, emulator, or web. To start directly for a platform:

```bash
npm run android
npm run ios
npm run web
```

## Quality checks

```bash
npm run lint
npm run typecheck
npm test
```

## Android APK build

The `preview` EAS profile is configured to produce an installable APK:

```bash
npx eas-cli build --platform android --profile preview
```

## Project structure

```text
src/
  app/                 Expo Router screens and layouts
  core/                API client and shared theme
  features/
    cart/              Cart store, validation, and loading UI
    favourites/        Favourites store
    products/          Product API, hooks, types, and cards
  shared/              Reusable UI, chrome state, and loading components
```

Cart and favourites are persisted on the device with AsyncStorage. Product data comes from DummyJSON; cart and favourites are local demo state and are not submitted to a server.
