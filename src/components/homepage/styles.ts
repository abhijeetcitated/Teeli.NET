// The two button styles of the light site chrome (homepage, navbar, footer). One accent colour: orange-700
// (#c2410c, 5.2:1 against white, so white-on-accent and accent-on-white both pass WCAG AA).
export const primaryButton =
  'inline-flex items-center justify-center rounded-lg bg-orange-700 px-5 py-3 text-base font-semibold text-white transition-colors duration-150 hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700';

export const secondaryButton =
  'inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition-colors duration-150 hover:border-zinc-500 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700';

export const textLink =
  'font-semibold text-orange-700 underline underline-offset-4 transition-colors duration-150 hover:text-orange-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700';

export const APP_URL = 'https://app.teeli.net';
