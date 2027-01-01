'use client';

import { trackEvent } from '@/lib/analytics-ga4';
import styles from './kit.module.css';

export default function Download() {
  return (
    <a
      href="/downloads/camera-practice/platform-02.zip"
      download
      className={styles.download}
      onClick={() => trackEvent('kit_download_click', { kit: 'platform_02', format: 'zip' })}
    >
      Download the free kit
      <svg viewBox="0 0 20 20" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden>
        <path d="M10 2v10m-4-4 4 4 4-4M3 12v5h14v-5" />
      </svg>
    </a>
  );
}
