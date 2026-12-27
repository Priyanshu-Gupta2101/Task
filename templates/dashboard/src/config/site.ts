/**
 * Branding & app-wide settings. Rebrand the whole template from here.
 *
 * - `name` / `shortName` appear in the sidebar, login page and document title.
 * - `brandColor` drives every primary button, focus ring, active nav item and accent.
 *   Pick a colour dark enough for white text (AA contrast). Light/dark tints are derived in CSS.
 * - `logo`: set to an image path in /public (e.g. "logo.svg") or leave null to use the monogram.
 */
export const site = {
  name: "Halcyon Admin",
  shortName: "Halcyon",
  description: "Operations dashboard",
  brandColor: "#4f46e5",
  logo: null as string | null,
  supportEmail: "support@example.com",
  /** Prefix for every localStorage key this app writes. Keep in sync with index.html. */
  storagePrefix: "halcyon",
} as const;

export const storageKeys = {
  auth: `${site.storagePrefix}.auth`,
  theme: `${site.storagePrefix}.theme`,
  sidebar: `${site.storagePrefix}.sidebar-collapsed`,
  prefs: `${site.storagePrefix}.prefs`,
} as const;
