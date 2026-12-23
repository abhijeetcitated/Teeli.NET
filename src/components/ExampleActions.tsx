'use client';

import type { ReactNode } from 'react';
import { trackEvent } from '@/lib/analytics-ga4';

// These are interactions with an example. Never count them as completed repairs or confirmed downloads.
export default function ExampleActions({ example, children }: {
  example: 'floor_plan' | 'vortex' | 'vortex_lab' | 'edge_count';
  children: ReactNode;
}) {
  return (
    <div
      onChange={(event) => {
        const control = event.target;
        if (event.isTrusted && control instanceof HTMLInputElement && control.type === 'radio' && control.checked) {
          trackEvent('example_view_change', { example, view: control.id });
        }
      }}
      onClick={(event) => {
        if (!event.isTrusted || !(event.target instanceof Element)) return;
        const link = event.target.closest('a');
        if (link?.hasAttribute('download')) {
          trackEvent('example_download_click', { example, asset: example === 'vortex_lab' ? link.pathname.split('/').pop() : link.pathname.split('.').pop() });
        } else if (link?.dataset.step) {
          trackEvent('glossary_next_step', { example, step: link.dataset.step });
        } else if (link?.dataset.view) {
          trackEvent('example_image_open', { example, view: link.dataset.view });
        }
      }}
    >
      {children}
    </div>
  );
}
