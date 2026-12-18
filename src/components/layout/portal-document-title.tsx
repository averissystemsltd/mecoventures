'use client';

import { useEffect } from 'react';

export function PortalDocumentTitle({ title }: { title: string }) {
  useEffect(() => {
    document.title = `${title} · Mariners Ecoventures`;
  }, [title]);

  return null;
}
