import { Platform } from 'react-native';

/**
 * Web only: show a visible focus ring for keyboard users (and hide it for mouse/touch).
 * Native platforms handle focus themselves, so this is a no-op there.
 */
export function installWebFocusStyles(color: string) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const id = 'app-focus-styles';
  const el = document.getElementById(id) ?? document.createElement('style');
  el.id = id;
  el.textContent = `
    *:focus-visible:not(input):not(textarea) { outline: 2px solid ${color} !important; outline-offset: 2px; }
    :focus:not(:focus-visible) { outline: none; }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
    }
  `;
  if (!el.parentNode) document.head.appendChild(el);
}
