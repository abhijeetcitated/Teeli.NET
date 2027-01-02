import type { MetadataRoute } from 'next';
import { getAllBlogPosts } from '@/lib/blog';
import { getAllGlossaryTerms } from '@/lib/glossary';
import { getToolListings } from '@/lib/tools';
import { getAllComparisons } from '@/lib/compare';
import { kabirFilm, kabirSlug } from '@/lib/kabir';
import moves from '@/components/blog/camera-moves.json';

// Google uses <lastmod> only when it is "consistently and verifiably accurate" and
// ignores <priority>/<changefreq>, so no entry carries the build time or those tags.
// https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
// - Static pages: the date their copy last changed (update it when you edit the page).
// - List pages: the newest date among the items they list.
// - Content pages: their own date field.

// L2 (light, honest rewrite of the info and legal pages).
const SITE_UPDATED = '2026-12-19';

// Content date → YYYY-MM-DD. "Sep 25, 2026" is read as the calendar day it names,
// so the result does not shift with the build machine's timezone.
function toDay(value?: string): string | undefined {
  if (!value) return undefined;
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const parsed = new Date(value);
  if (isNaN(parsed.getTime())) return undefined;
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${parsed.getFullYear()}-${month}-${day}`;
}

function newest(days: (string | undefined)[]): string | undefined {
  return days.filter((day): day is string => Boolean(day)).sort().pop();
}

export default function sitemap(): MetadataRoute.Sitemap {
  const blogs = getAllBlogPosts();
  const glossaryTerms = getAllGlossaryTerms();
  const tools = getToolListings();
  const comparisons = getAllComparisons();

  // Base URLs
  const baseUrl = 'https://teeli.net';

  const lessons: Record<string, { title: string; clip: string; poster: string; seconds: number }> = {
    'blender-animation-sound-sync': {
      title: 'Sound cues in 100 Points with Hindi narration',
      clip: '100-points/sound-sync', poster: '100-points/sound-sync', seconds: 44,
    },
    'claude-blender-animation': {
      title: 'From Blender rig to the three-ring throw in 100 Points',
      clip: '100-points/ring-breakdown', poster: '100-points/ring-poster', seconds: 50,
    },
    'blender-free-camera-navigation': {
      title: 'Why the camera resets when you scrub the timeline',
      clip: 'free-camera-navigation/camera-snap', poster: 'free-camera-navigation/camera-snap', seconds: 30,
    },
  };

  const newestPost = newest(blogs.map((post) => toDay(post.dateModified ?? post.date)));
  const cameraVideos: MetadataRoute.Sitemap = moves.map(({ id, title, summary }) => ({
    url: baseUrl + '/blog/blender-camera-skill-preset/watch/' + id,
    lastModified: '2026-12-27',
    videos: [{
      title: title + ' in Blender',
      description: summary,
      thumbnail_loc: baseUrl + '/camera-lab/' + id + '.webp',
      content_loc: baseUrl + '/camera-lab/' + id + '.mp4',
      duration: 10,
    }],
  }));

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: '2026-12-31' },
    { url: baseUrl + '/portfolio', lastModified: '2027-01-02' },
    {
      url: baseUrl + '/kits/blender-camera',
      lastModified: '2026-12-31',
      images: [baseUrl + '/downloads/camera-practice/platform-02.webp'],
      videos: [{
        title: 'Platform 02 • Three camera moves in Blender',
        description: 'Follow a red suitcase through a reveal, push-in and orbit in an editable station scene.',
        thumbnail_loc: baseUrl + '/downloads/camera-practice/platform-02.webp',
        content_loc: baseUrl + '/downloads/camera-practice/platform-02.mp4',
        duration: 30,
      }],
    },
    { url: `${baseUrl}/blog`, lastModified: newestPost },
    { url: baseUrl + '/labs/vortex-92', lastModified: '2026-12-23' },
    { url: `${baseUrl}/docs`, lastModified: SITE_UPDATED },
    { url: `${baseUrl}/company/about`, lastModified: SITE_UPDATED },
    { url: `${baseUrl}/contact`, lastModified: SITE_UPDATED },
    { url: `${baseUrl}/privacy`, lastModified: SITE_UPDATED },
    { url: `${baseUrl}/terms`, lastModified: SITE_UPDATED },
    { url: `${baseUrl}/cookies`, lastModified: SITE_UPDATED },
  ];

  // Blog post URLs with image metadata (Google Image Search SEO)
  const blogPages: MetadataRoute.Sitemap = blogs.map((post) => {
    // Build images array for sitemap (helps Google discover images faster)
    const images: string[] = [];
    if (post.image) {
      images.push(`https://teeli.net${post.image}`);
    }
    if (post.slug === kabirSlug) {
      for (const file of ['classroom', 'opus-pose', 'ultra-portrait', 'outfits']) {
        images.push(baseUrl + '/blog/kabir/' + file + '.webp');
      }
    }
    if (post.projectFiles?.comparison) {
      images.push(`https://teeli.net${post.projectFiles.comparison.plan}`);
    }
    if (post.thumbnail && post.thumbnail !== post.image) {
      images.push(`https://teeli.net${post.thumbnail}`);
    }

    const lesson = lessons[post.slug];
    return {
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: toDay(post.dateModified ?? post.date),
      images: images.length > 0 ? images : undefined,
      videos: post.slug === kabirSlug ? [{
        title: kabirFilm.title,
        description: kabirFilm.description,
        thumbnail_loc: baseUrl + kabirFilm.poster,
        content_loc: baseUrl + kabirFilm.src,
        duration: kabirFilm.seconds,
      }] : lesson ? [{
        title: lesson.title,
        description: post.metaDescription || post.excerpt,
        thumbnail_loc: baseUrl + '/blog/' + lesson.poster + '.webp',
        content_loc: baseUrl + '/blog/' + lesson.clip + '.mp4',
        duration: lesson.seconds,
      }] : undefined,
    };
  });

  // Glossary Pages
  const glossaryIndex: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/glossary`,
      lastModified: newest(glossaryTerms.map((t) => toDay(t.updatedDate))),
    },
  ];

  const glossaryPages: MetadataRoute.Sitemap = glossaryTerms.map((t) => ({
    url: `${baseUrl}/glossary/${t.slug}`,
    lastModified: toDay(t.updatedDate),
    images: t.diagram ? [baseUrl + t.diagram.src] : undefined,
  }));

  // Tools Pages
  const toolsPages: MetadataRoute.Sitemap = tools.map((t) => ({
    url: `${baseUrl}/tools/${t.slug}`,
    lastModified: toDay(t.lastUpdated),
  }));

  const toolsIndex: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/tools`,
      lastModified: newest(tools.map((t) => toDay(t.lastUpdated))),
    },
  ];

  // Compare Pages
  const comparePages: MetadataRoute.Sitemap = comparisons.map((c) => ({
    url: `${baseUrl}/compare/${c.slug}`,
    lastModified: toDay(c.updatedDate),
  }));

  const compareIndex: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/compare`,
      lastModified: newest(comparisons.map((c) => toDay(c.updatedDate))),
    },
  ];

  return [
    ...staticPages,
    ...glossaryIndex,
    ...glossaryPages,
    ...toolsIndex,
    ...toolsPages,
    ...compareIndex,
    ...comparePages,
    ...blogPages,
    ...cameraVideos,
  ];
}
