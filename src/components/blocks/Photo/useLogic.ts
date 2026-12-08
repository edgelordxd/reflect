'use client';
import { useEffect, useState } from 'react';
import { loadPhoto } from '@/lib/client';
import { useT } from '@/lib/i18n';
import type { Photo } from '@/types/guide';

/** Searches the photo for the model's query (cached: the stream already started the search). */
export function useLogic(query: string) {
  const strings = useT();
  const [photo, setPhoto] = useState<Photo | null>(null);

  useEffect(() => {
    let mounted = true;
    void loadPhoto(query).then((found) => mounted && setPhoto(found));

    return () => {
      mounted = false;
    };
  }, [query]);

  return { strings, photo };
}
