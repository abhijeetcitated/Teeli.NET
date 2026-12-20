'use client';

import { useState, type DragEvent } from 'react';
import { trackEvent } from '@/lib/analytics-ga4';

const EMBED_URL = 'https://app.teeli.net/embed/check?source=home';
const IFRAME_TITLE = 'Free 3D file check - TEELI';
const FORMATS = ['.STL', '.GLB', '.OBJ (zip)'];

// Click-to-load free check. The app's iframe is not in the initial HTML; it mounts only after the visitor
// clicks the card or drops a file on it. teeli.net never reads the file: after a drop the visitor drops it
// again inside the checker. Other pages pass their own embed URL (e.g. `?source=tools:<slug>`) and iframe title;
// with no props the output is the homepage card.
export default function CheckCard({
  embedUrl = EMBED_URL,
  iframeTitle = IFRAME_TITLE,
}: {
  embedUrl?: string;
  iframeTitle?: string;
}) {
  const [state, setState] = useState<'idle' | 'clicked' | 'dropped'>('idle');
  const [dragging, setDragging] = useState(false);

  if (state !== 'idle') {
    return (
      <div>
        {state === 'dropped' && (
          <p className="mb-3 rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-zinc-900" role="status">
            The checker is loading. Drop your file again inside it: this page does not read your file.
          </p>
        )}
        <iframe
          src={embedUrl}
          title={iframeTitle}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads"
          className="block h-[560px] w-full rounded-xl border border-zinc-200 bg-white"
        />
      </div>
    );
  }

  // Record the request to open the checker, never a file upload or a completed check.
  const openChecker = (action: 'clicked' | 'dropped', trusted: boolean) => {
    setState(action);
    if (!trusted) return;

    trackEvent('checker_open', { method: action === 'clicked' ? 'button' : 'drop' });
  };

  const onDragOver = (event: DragEvent) => {
    event.preventDefault();
    setDragging(true);
  };
  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    openChecker('dropped', event.isTrusted);
  };

  return (
    <button
      type="button"
      data-check-card
      onClick={(event) => openChecker('clicked', event.isTrusted)}
      onDragOver={onDragOver}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={`flex h-[240px] w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 ${
        dragging ? 'border-orange-700 bg-orange-50' : 'border-zinc-300 bg-zinc-50 hover:border-orange-700 hover:bg-white'
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-8 w-8 text-orange-700" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
      </svg>
      <span className="text-lg font-semibold text-zinc-900">Click or drop a file to start the free check</span>
      <span className="flex flex-wrap justify-center gap-2">
        {FORMATS.map((ext) => (
          <span key={ext} className="rounded border border-zinc-300 bg-white px-2 py-0.5 text-xs font-semibold text-zinc-700">{ext}</span>
        ))}
      </span>
      <span className="text-sm text-zinc-600">Up to 200 MB, no account needed. Checked on TEELI servers.</span>
    </button>
  );
}
