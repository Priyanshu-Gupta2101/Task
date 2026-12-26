import { SplashScreen } from 'expo-router';
import { useEffect } from 'react';

import { useSession } from './SessionProvider';

void SplashScreen.preventAutoHideAsync();

/** Keeps the native splash screen up until the stored session has been restored. */
export function SplashScreenController() {
  const { isLoading } = useSession();

  useEffect(() => {
    if (!isLoading) SplashScreen.hide();
  }, [isLoading]);

  return null;
}
