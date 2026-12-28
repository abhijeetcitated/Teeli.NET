import { BlogPost } from './blog';
import { extractVideosFromContent, VideoInfo } from './extract-video';
import { LINKEDIN_COMPANY_URL } from './social-links';
import { isoDate } from '@/components/blog/dates';

// Extract keywords from content headings
export function extractKeywords(content: string): string[] {
  const keywords: string[] = [];
  const lines = content.split('\n');
  
  lines.forEach(line => {
    const trimmed = line.trim();
    // Extract from H2 and H3 headings
    if (trimmed.startsWith('## ') || trimmed.startsWith('### ')) {
      const heading = trimmed.replace(/^#{2,3}\s+/, '').replace(/[^\w\s]/g, '');
      const words = heading.split(/\s+/).filter(w => w.length > 3);
      keywords.push(...words);
    }
  });
  
  // Return unique keywords, limit to 10
  return [...new Set(keywords)].slice(0, 10);
}

// Count words in content
export function countWords(content: string): number {
  return content.split(/\s+/).filter(word => word.length > 0).length;
}

// Unknown extensions return undefined (the property is then omitted rather than guessed).
export function imageMimeType(path: string): string | undefined {
  const clean = path.split(/[?#]/)[0].toLowerCase();
  if (clean.endsWith('.webp')) return 'image/webp';
  if (clean.endsWith('.png') || clean.endsWith('/opengraph-image')) return 'image/png';
  if (clean.endsWith('.jpg') || clean.endsWith('.jpeg')) return 'image/jpeg';
  if (clean.endsWith('.avif')) return 'image/avif';
  if (clean.endsWith('.svg')) return 'image/svg+xml';
  return undefined;
}

// Hero image height: the site OG image (next/og, /opengraph-image) is 1200 × 630; post heroes are 1200 × 900.
function heroImageHeight(path: string): number {
  const src = path.split(/[?#]/)[0];
  return src.endsWith('/opengraph-image') || src.endsWith('/blog/kabir/cover.webp') ? 630 : 900;
}

// Generate Article schema
export function generateArticleSchema(post: BlogPost, canonicalUrl: string) {
  const keywords = post.topics?.length ? post.topics : extractKeywords(post.content || '');
  const wordCount = countWords(post.content || '');
  const published = isoDate(post.date);
  const teamByline = /^TEELI(?:\s+.*Team)?$/i.test(post.author);
  
  // Primary image (hero image for article)
  const primaryImage = post.image ? `https://teeli.net${post.image}` : undefined;
  
  // Thumbnail/social image (optimized for sharing)
  const thumbnailImage = post.thumbnail ? `https://teeli.net${post.thumbnail}` : primaryImage;
  
  // Build comprehensive image array for schema
  const images = [];
  if (primaryImage) {
    images.push({
      "@type": "ImageObject",
      "url": primaryImage,
      "width": 1200,
      "height": heroImageHeight(primaryImage),
      "caption": post.imageAlt || post.title,
      "encodingFormat": imageMimeType(primaryImage),
    });
  }
  const comparison = post.projectFiles?.comparison;
  if (comparison) {
    images.push({
      "@type": "ImageObject",
      "url": `https://teeli.net${comparison.plan}`,
      "width": 1200,
      "height": 900,
      "caption": comparison.planAlt,
      "encodingFormat": imageMimeType(comparison.plan),
    });
  }
  if (thumbnailImage && thumbnailImage !== primaryImage) {
    images.push({
      "@type": "ImageObject",
      "url": thumbnailImage,
      "width": 1200,
      "height": 630,
      "caption": post.thumbnailAlt || `${post.title} - Social Share Image`,
      "encodingFormat": imageMimeType(thumbnailImage),
      "thumbnail": thumbnailImage,
    });
  }
  
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": post.title,
    "alternativeHeadline": post.metaTitle || post.title,
    "description": post.excerpt || post.metaDescription,
    "image": images.length > 0 ? images : undefined,
    "datePublished": published,
    "dateModified": post.dateModified ?? published,
    "author": {
      "@type": teamByline ? "Organization" : "Person",
      "name": post.author,
      ...(!teamByline && post.authorRole && { "jobTitle": post.authorRole }),
      "url": "https://teeli.net/company/about"
    },
    "publisher": {
      "@type": "Organization",
      "name": "TEELI.NET",
      "url": "https://teeli.net",
      "logo": {
        "@type": "ImageObject",
        "url": "https://teeli.net/teeli-logo.svg",
        "width": 512,
        "height": 512
      },
      "sameAs": [
        "https://twitter.com/teeli_net",
        LINKEDIN_COMPANY_URL
      ]
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": canonicalUrl
    },
    "url": canonicalUrl,
    "articleSection": post.category,
    "keywords": keywords.join(', '),
    "wordCount": wordCount,
    "inLanguage": post.language ?? "en-US",
    "isAccessibleForFree": true,
    "backstory": post.excerpt
  };
}

// L2: no FAQPage, HowTo, SpeakableSpecification or Dataset/DataDownload JSON-LD anywhere on the site.
// Posts emit Article, BreadcrumbList, VideoObject (only for real videos) and ImageObject.

// Generate BreadcrumbList schema
export function generateBreadcrumbSchema(post: BlogPost) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://teeli.net"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Blog",
        "item": "https://teeli.net/blog"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": post.title,
        "item": `https://teeli.net/blog/${post.slug}`
      }
    ]
  };
}

// Generate VideoObject schema for hero videos
export function generateVideoObjectSchema(post: BlogPost, canonicalUrl: string) {
  if (!post.videoMetadata) return null;
  
  const video = post.videoMetadata;
  const videoUrl = video.url.startsWith('http') 
    ? video.url 
    : `https://teeli.net${video.url}`;
  
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "name": video.title || post.title,
    "description": video.description || post.excerpt,
    "thumbnailUrl": video.thumbnailUrl 
      ? (video.thumbnailUrl.startsWith('http') 
          ? video.thumbnailUrl 
          : `https://teeli.net${video.thumbnailUrl}`)
      : post.image 
        ? `https://teeli.net${post.image}` 
        : undefined,
    "uploadDate": video.uploadDate || post.date,
    "duration": video.duration || "PT7S", // Default 7 seconds
    "contentUrl": videoUrl,
    "embedUrl": videoUrl,
    "publisher": {
      "@type": "Organization",
      "name": "TEELI.NET",
      "logo": {
        "@type": "ImageObject",
        "url": "https://teeli.net/teeli-logo.svg"
      }
    },
    "author": {
      "@type": "Person",
      "name": post.author
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": canonicalUrl
    }
  };
}

// Generate VideoObject schema for content videos (auto-detected)
export function generateContentVideoSchemas(post: BlogPost, canonicalUrl: string): SchemaObject[] {
  if (!post.content) return [];
  
  const videos = extractVideosFromContent(post.content);
  
  if (videos.length === 0) return [];
  
  const schemas: SchemaObject[] = [];
  
  videos.forEach((video: VideoInfo) => {
    const videoUrl = video.url.startsWith('http') 
      ? video.url 
      : `https://teeli.net${video.url}`;
    
    const embedUrl = video.embedUrl.startsWith('http')
      ? video.embedUrl
      : `https://teeli.net${video.embedUrl}`;
    
    // Extract first 160 chars from content for description
    const contentText = post.content!.replace(/#+ /g, '').replace(/[*_`]/g, '');
    const first160Chars = contentText.substring(0, 160).trim() + '...';
    
    schemas.push({
      "@context": "https://schema.org",
      "@type": "VideoObject",
      "name": post.title,
      "description": post.metaDescription || first160Chars,
      "thumbnailUrl": video.thumbnailUrl 
        ? (video.thumbnailUrl.startsWith('http') 
            ? video.thumbnailUrl 
            : `https://teeli.net${video.thumbnailUrl}`)
        : "https://teeli.net/blog/video-thumbnail-default.webp",
      "uploadDate": post.date,
      "duration": video.duration || "PT3M",
      "contentUrl": videoUrl,
      "embedUrl": embedUrl,
      "publisher": {
        "@type": "Organization",
        "name": "TEELI.NET",
        "logo": {
          "@type": "ImageObject",
          "url": "https://teeli.net/teeli-logo.svg"
        }
      },
      "author": {
        "@type": "Person",
        "name": post.author
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": canonicalUrl
      }
    });
  });
  
  return schemas;
}

// Schema type for JSON-LD
type SchemaObject = Record<string, unknown>;

// Generate ImageObject schema for hero image (Google Image Search optimization)
export function generateImageObjectSchema(post: BlogPost, canonicalUrl: string): SchemaObject | null {
  if (!post.image) return null;
  
  const imageUrl = post.image.startsWith('http') 
    ? post.image 
    : `https://teeli.net${post.image}`;
  
  return {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    "contentUrl": imageUrl,
    "url": imageUrl,
    "width": 1200,
    "height": heroImageHeight(imageUrl),
    "caption": post.imageAlt || post.title,
    "description": post.imageAlt || `${post.title} - Visual representation`,
    "encodingFormat": imageMimeType(imageUrl),
    "author": {
      "@type": "Person",
      "name": post.author
    },
    "publisher": {
      "@type": "Organization",
      "name": "TEELI.NET"
    },
    "datePublished": post.date,
    "inLanguage": post.language ?? "en-US",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": canonicalUrl
    },
    "isPartOf": {
      "@type": "WebPage",
      "@id": canonicalUrl
    },
    "representativeOfPage": true,
    "license": "https://creativecommons.org/licenses/by-nc-nd/4.0/",
    "acquireLicensePage": "https://teeli.net/terms"
  };
}

// Generate ImageObject schema for social thumbnail (OpenGraph/Twitter optimization)
export function generateThumbnailImageSchema(post: BlogPost, canonicalUrl: string): SchemaObject | null {
  if (!post.thumbnail) return null;
  
  const thumbnailUrl = post.thumbnail.startsWith('http')
    ? post.thumbnail
    : `https://teeli.net${post.thumbnail}`;
  
  return {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    "contentUrl": thumbnailUrl,
    "url": thumbnailUrl,
    "width": 1200,
    "height": 630,
    "caption": post.thumbnailAlt || `${post.title} - Social Share Image`,
    "description": post.thumbnailAlt || `Share image for ${post.title}`,
    "encodingFormat": imageMimeType(thumbnailUrl),
    "thumbnail": thumbnailUrl,
    "author": {
      "@type": "Person",
      "name": post.author
    },
    "publisher": {
      "@type": "Organization",
      "name": "TEELI.NET"
    },
    "datePublished": post.date,
    "inLanguage": post.language ?? "en-US",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": canonicalUrl
    },
    "isPartOf": {
      "@type": "WebPage",
      "@id": canonicalUrl
    },
    "representativeOfPage": true,
    "license": "https://creativecommons.org/licenses/by-nc-nd/4.0/",
    "acquireLicensePage": "https://teeli.net/terms"
  };
}

// Generate all schemas for a blog post
export function generateAllSchemas(post: BlogPost) {
  const canonicalUrl = `https://teeli.net/blog/${post.slug}`;
  const schemas: SchemaObject[] = [];
  
  // 1. Article schema (always)
  schemas.push(generateArticleSchema(post, canonicalUrl));
  
  // 2. Breadcrumb schema (always)
  schemas.push(generateBreadcrumbSchema(post));
  
  // 3. VideoObject schema (if hero video exists)
  if (post.heroVideo && post.videoMetadata) {
    const videoSchema = generateVideoObjectSchema(post, canonicalUrl);
    if (videoSchema) {
      schemas.push(videoSchema);
    }
  }
  
  // 4. Content video schemas (auto-detected from markdown)
  if (post.content) {
    const contentVideoSchemas = generateContentVideoSchemas(post, canonicalUrl);
    schemas.push(...contentVideoSchemas);
  }
  
  // 7. ImageObject schema for hero image (Google Image Search)
  if (post.image) {
    const imageSchema = generateImageObjectSchema(post, canonicalUrl);
    if (imageSchema) {
      schemas.push(imageSchema);
    }
  }
  
  // 8. ImageObject schema for social thumbnail (OpenGraph optimization)
  if (post.thumbnail && post.thumbnail !== post.image) {
    const thumbnailSchema = generateThumbnailImageSchema(post, canonicalUrl);
    if (thumbnailSchema) {
      schemas.push(thumbnailSchema);
    }
  }
  
  return schemas;
}
