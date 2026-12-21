import type { Metadata } from 'next'
import Link from 'next/link'
import Footer from '@/components/FooterOptimized'
import { PRINT_CALCULATOR } from '@/lib/tools'
import Calculator from './Calculator'
import Guide from './Guide'
import styles from './calculator.module.css'

const { name, slug, metaDescription: description, lastUpdated } = PRINT_CALCULATOR
const url = 'https://teeli.net/tools/' + slug
const title = name + ' – Cost per Part & Quotes'

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: 'website', siteName: 'TEELI.NET' },
  twitter: { title, description, card: 'summary' },
}

const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebApplication', name, description, url, dateModified: lastUpdated,
      applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', isAccessibleForFree: true },
    { '@type': 'BreadcrumbList', itemListElement:
      [['Home', 'https://teeli.net/'], ['Tools', 'https://teeli.net/tools'], [name, url]]
        .map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
  ],
}

export default function PrintCostPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <div className={styles.heading}>
            <nav aria-label="Breadcrumb">
              <Link href="/">Home</Link> / <Link href="/tools">Tools</Link> / <span aria-current="page">Print cost</span>
            </nav>
            <h1>{name}</h1>
            <p>Turn filament weight and print time into a cost per part and a customer quote.</p>
          </div>
          <noscript>Enable JavaScript to edit the example. The guide below explains the calculations.</noscript>
          <Calculator />
          <Guide />
        </div>
      </main>
      <Footer />
    </>
  )
}
