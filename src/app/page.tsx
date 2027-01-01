import type { Metadata } from 'next';
import Landing from '@/components/landing/Landing';
import { HOME_DESCRIPTION, HOME_TITLE } from '@/lib/site-schema';

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: { url: 'https://teeli.net', title: HOME_TITLE, description: HOME_DESCRIPTION },
  twitter: { title: HOME_TITLE, description: HOME_DESCRIPTION },
};

export default function Home() {
  return <Landing />;
}
