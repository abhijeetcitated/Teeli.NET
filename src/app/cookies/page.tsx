import type { Metadata } from 'next';
import ProsePage, { ProseSection, RelatedLinks } from '@/components/site/ProsePage';

const TITLE = 'Cookie Policy';
const DESCRIPTION =
  'Which cookies and browser storage teeli.net uses: essential session and security storage, cookieless Vercel analytics, optional GA4 and saved preferences.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/cookies' },
  openGraph: { url: 'https://teeli.net/cookies', title: 'TEELI Cookie Policy', description: DESCRIPTION },
  twitter: { title: 'TEELI Cookie Policy', description: DESCRIPTION },
};

const cookieTypes = [
  {
    type: 'Essential Cookies & Storage',
    necessary: true,
    description: 'Required to deliver the website and platform securely.',
    retention: 'Session to 12 months, depending on purpose',
    examples: [
      'Authentication and session handling on TEELI platform pages',
      'Security, abuse prevention, and request integrity',
      'Load balancing, caching, and reliable page delivery',
      'Remembering cookie or privacy choices where a consent control is shown',
    ],
  },
  {
    type: 'Analytics & Performance',
    necessary: false,
    description: 'Used to understand site usage and improve performance.',
    retention: 'Vercel: aggregated/short-lived; GA4: up to 2 years by default',
    examples: [
      'Vercel Web Analytics page views and referrer trends without cookies',
      'Vercel Speed Insights Core Web Vitals and device/browser performance',
      'Google Analytics 4 page views and events when GA4 is enabled',
      'Google Tag Manager may load measurement tags configured by TEELI.NET',
    ],
  },
  {
    type: 'Preference Storage',
    necessary: false,
    description: 'Remembers choices you make while using TEELI.NET.',
    retention: 'Until you clear browser storage or change the setting',
    examples: [
      'Theme preferences such as dark or light mode',
      'Saved blog bookmarks, likes, shares, and local view history',
      'Interface preferences that make repeat visits easier',
      'Local browser settings that are not used for advertising',
    ],
  },
  {
    type: 'Functional Storage',
    necessary: false,
    description: 'Supports optional features that improve product workflows.',
    retention: 'Feature-specific; usually until cleared or changed',
    examples: [
      'Video or interactive viewer preferences when those tools are used',
      'Saved dashboard preferences on app.teeli.net',
      'Support or contact form state used to complete a request',
      'Notification or communication preferences if you opt in',
    ],
  },
];

export default function CookiePolicyPage() {
  return (
    <ProsePage
      title="Cookie Policy"
      intro={<p>How TEELI.NET uses cookies, local storage, analytics, and similar technologies.</p>}
      meta={<p>Last updated: December 19, 2026 | Effective as of December 19, 2026</p>}
    >
      <section className="space-y-3 leading-relaxed text-zinc-700">
        <p>
          This Cookie Policy applies to teeli.net and TEELI-operated platform pages that link to it. Cookies are small
          files stored in your browser. Similar technologies include localStorage, scripts, pixels, and performance
          beacons. We use them only for site delivery, security, product preferences, analytics, and performance
          monitoring. We do not use this website to sell cookie data or run third-party advertising cookies.
        </p>
      </section>

      <ProseSection id="types" title="Types of cookies and storage">
        <div className="grid gap-4 sm:grid-cols-2">
          {cookieTypes.map((cookie) => (
            <div key={cookie.type} className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-zinc-900">{cookie.type}</h3>
                {cookie.necessary ? (
                  <span className="rounded border border-zinc-300 bg-white px-2 py-0.5 text-xs font-semibold text-zinc-700">
                    Required
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-sm text-zinc-700">{cookie.description}</p>
              <p className="mt-2 text-sm text-zinc-600">Retention: {cookie.retention}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-zinc-700 marker:text-zinc-500">
                {cookie.examples.map((example) => (
                  <li key={example}>{example}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </ProseSection>

      <ProseSection id="managing" title="Managing your cookies">
        <h3 className="pt-2 text-base font-bold text-zinc-900">Browser settings</h3>
        <p>
          Most browsers allow you to block cookies, accept only first-party cookies, delete existing cookies, and clear
          localStorage for a specific site. Blocking essential cookies can prevent login, security checks, file upload
          flows, or other platform features from working correctly.
        </p>
        <h3 className="pt-2 text-base font-bold text-zinc-900">Analytics choices</h3>
        <p>
          TEELI.NET uses Vercel Analytics and Speed Insights for privacy-conscious, aggregated measurement. Google
          Analytics and Google Tag Manager are configured separately and may set analytics cookies when enabled. If a
          consent banner or preference control is displayed, use it to manage non-essential analytics choices.
        </p>
        <h3 className="pt-2 text-base font-bold text-zinc-900">Local storage controls</h3>
        <p>
          Some preferences and interactions are saved in your browser&apos;s localStorage. You can clear these records
          from browser site-data settings. Clearing local storage may reset theme choices, bookmarks, likes, local view
          counts, and saved UI state.
        </p>
      </ProseSection>

      <ProseSection id="third-party" title="Third-party technologies">
        <p>
          TEELI.NET currently uses Vercel for hosting, analytics, and performance insights. The website is also
          configured for Google Analytics 4 and Google Tag Manager. GA4 JavaScript tags use first-party cookies such as
          _ga and _ga_[id] to distinguish users and sessions. We do not intentionally use third-party advertising
          cookies on teeli.net. If advertising, remarketing, payment, chat, or embedded media tools are added later,
          this page must be updated with the provider, purpose, and retention details.
        </p>
      </ProseSection>

      <RelatedLinks
        links={[
          { href: '/privacy', label: 'Privacy Policy' },
          { href: '/terms', label: 'Terms of Service' },
          { href: '/contact', label: 'Contact' },
        ]}
      />
    </ProsePage>
  );
}
