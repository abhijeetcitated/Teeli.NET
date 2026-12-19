import { LINKEDIN_COMPANY_URL, TEELI_APP_URL } from './social-links';

/**
 * Sitewide Schema.org entity graph (Organization + WebSite + SoftwareApplication).
 *
 * This is the "entity-first" foundation for GEO/AEO: it defines who Teeli is as a
 * stable, cross-referenced entity (@id links) so AI engines and search can ground
 * brand mentions, attribute citations, and understand the product. Rendered once,
 * server-side, in the root layout so every page (and non-JS AI crawlers) sees it.
 */

const SITE_URL = 'https://teeli.net';

// One identity everywhere (title, description, OG/Twitter, JSON-LD, llms.txt): check and repair broken 3D files.
export const SITE_DESCRIPTION =
  'Online check and repair for broken 3D files (STL, GLB, zipped OBJ): open holes, non-manifold edges, flipped normals, watertightness and units.';

export const HOME_TITLE = 'TEELI - Check & Repair Broken 3D Files Online (STL, GLB)';
export const HOME_DESCRIPTION =
  'Free check for broken STL, GLB and zipped OBJ files: find open holes, non-manifold edges and flipped normals, then repair the file for 3D printing.';

export function generateSiteSchemaGraph(): object {
  const organization = {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'TEELI.NET',
    // Brand disambiguation: AI engines confuse "Teeli" with teeli.com (a tea-filter shop).
    alternateName: 'TEELI.NET',
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      '@id': `${SITE_URL}/#logo`,
      url: `${SITE_URL}/teeli-logo.svg`,
      contentUrl: `${SITE_URL}/teeli-logo.svg`,
      caption: 'TEELI.NET',
    },
    image: { '@id': `${SITE_URL}/#logo` },
    description: SITE_DESCRIPTION,
    sameAs: [LINKEDIN_COMPANY_URL, 'https://github.com/abhijeetcitated'],
  };

  const website = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: 'TEELI.NET',
    description: SITE_DESCRIPTION,
    publisher: { '@id': `${SITE_URL}/#organization` },
    inLanguage: 'en-US',
  };

  const softwareApplication = {
    '@type': 'SoftwareApplication',
    '@id': `${SITE_URL}/#app`,
    name: 'Teeli',
    url: TEELI_APP_URL,
    applicationCategory: 'UtilitiesApplication',
    applicationSubCategory: '3D file check and repair',
    operatingSystem: 'Web browser',
    description: SITE_DESCRIPTION,
    featureList: [
      'Checks STL, GLB and zipped OBJ files',
      'Non-manifold edge check and repair',
      'Open hole check and repair',
      'Flipped normal check and repair',
      'Watertightness check',
      'Units check',
    ],
    publisher: { '@id': `${SITE_URL}/#organization` },
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [organization, website, softwareApplication],
  };
}
