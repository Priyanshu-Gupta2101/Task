import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Rebrand here. Everything that identifies the app (store name, URL scheme,
 * bundle ids, colours used by native splash/icons) lives in this one object.
 */
const BRAND = {
  name: 'Orbit',
  slug: 'orbit-starter',
  scheme: 'orbit',
  bundleId: 'com.example.orbit', // iOS bundleIdentifier + Android package
  primaryColor: '#5b5bd6',
  splashBackground: '#f7f7fb',
  splashBackgroundDark: '#0f0f17',
  // Paste the id from `npx eas-cli@latest init` here (or set EAS_PROJECT_ID).
  easProjectId: process.env.EAS_PROJECT_ID ?? '',
} as const;

/**
 * Optional sub-path for the web export, e.g. BASE_PATH=/task/templates/mobile/
 * Expo expects no trailing slash. Only applied when set.
 */
const basePath = process.env.BASE_PATH?.replace(/\/+$/, '');

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: BRAND.name,
  slug: BRAND.slug,
  scheme: BRAND.scheme,
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    supportsTablet: true,
    bundleIdentifier: BRAND.bundleId,
  },
  android: {
    package: BRAND.bundleId,
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    output: 'single',
    favicon: './assets/favicon.png',
    name: BRAND.name,
    themeColor: BRAND.primaryColor,
  },
  plugins: [
    'expo-router',
    'expo-status-bar',
    'expo-secure-store',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 160,
        resizeMode: 'contain',
        backgroundColor: BRAND.splashBackground,
        dark: { backgroundColor: BRAND.splashBackgroundDark },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    ...(basePath ? { baseUrl: basePath } : {}),
  },
  extra: {
    ...(BRAND.easProjectId ? { eas: { projectId: BRAND.easProjectId } } : {}),
  },
});
