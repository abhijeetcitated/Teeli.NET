import { ImageResponse } from 'next/og';

/**
 * Branded default social-share image, generated at build time with next/og.
 * Replaces the old broken /logos/teeli-og-default.png reference and gives every
 * page a real 1200×630 raster preview (SVG OG images don't render on X/FB/LinkedIn).
 * Blog posts still override this with their own thumbnails.
 */

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = 'image/png';
export const ogAlt = 'TEELI.NET - Check & repair broken 3D files (STL, GLB, zipped OBJ)';

export function renderTeeliOG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '80px',
          backgroundColor: '#ffffff',
          color: '#18181b',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            fontSize: 32,
            letterSpacing: 8,
            color: '#c2410c',
            fontWeight: 700,
          }}
        >
          TEELI.NET
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 30,
            fontSize: 78,
            fontWeight: 800,
            lineHeight: 1.05,
            maxWidth: 960,
          }}
        >
          Check &amp; repair broken 3D files
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 30,
            fontSize: 30,
            color: '#3f3f46',
            maxWidth: 880,
            lineHeight: 1.35,
          }}
        >
          Free check for STL, GLB and zipped OBJ files: open holes, non-manifold
          edges and flipped normals, then repair the file for 3D printing.
        </div>
        <div style={{ display: 'flex', marginTop: 'auto', fontSize: 26, color: '#52525b' }}>
          teeli.net
        </div>
      </div>
    ),
    { ...ogSize },
  );
}
