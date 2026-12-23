import CheckCard from '@/components/homepage/CheckCard';
import { APP_URL, textLink } from '@/components/homepage/styles';

interface ToolUploadDropzoneProps {
  slug?: string;
  sizeCapMB?: number;
}

// The real checker runs inside the TEELI app. Like the homepage card, the initial HTML has no iframe: the
// card mounts `embed/check?source=tools:<slug>` only after a click or a drop, and teeli.net never reads the file.
export default function ToolUploadDropzone({ slug = 'fix-non-manifold-stl', sizeCapMB = 200 }: ToolUploadDropzoneProps) {
  const source = `tools:${slug}`;
  return (
    <div className="my-6 w-full">
      <CheckCard embedUrl={`${APP_URL}/embed/check?source=${source}`} iframeTitle="Free 3D file check - TEELI" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-600">
        {slug === 'fix-non-manifold-stl' ? (
          <a href="#vortex-practice" className={textLink}>Try a broken sample without uploading ↓</a>
        ) : (
          <span>.STL · .GLB · .OBJ (zipped) · up to {sizeCapMB} MB · checked on TEELI servers</span>
        )}
        <a href={`${APP_URL}/check?source=${source}`} target="_blank" rel="noopener noreferrer" className={textLink}>
          Open the checker in a new tab
        </a>
      </div>
    </div>
  );
}
