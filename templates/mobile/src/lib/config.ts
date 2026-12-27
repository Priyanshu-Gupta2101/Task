import Constants from 'expo-constants';

/** Runtime app info, read from app.config.ts so the brand is defined in one place. */
export const appConfig = {
  name: Constants.expoConfig?.name ?? 'App',
  version: Constants.expoConfig?.version ?? '1.0.0',
  apiUrl: process.env.EXPO_PUBLIC_API_URL || null,
};
