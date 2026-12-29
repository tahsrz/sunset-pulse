'use client';

import { useMemo } from 'react';
import type { Book } from '@/lib/flipbook';
import type { Publication } from '@/lib/flipbooks/contract';
import Reader from './Reader';

export default function SharedReader({ share }: { share: Publication }) {
  const book = useMemo<Book>(() => ({
    name: share.title,
    count: share.count,
    async page(number, signal, thumbnail) {
      const response = await fetch(
        `/api/flipbooks/${share.token}/${share.revision}/${number}${thumbnail ? '?thumb=1' : ''}`,
        { signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' },
      );
      if (!response.ok) throw new Error('This version is no longer available.');
      return response.json();
    },
  }), [share]);
  return <Reader book={book} />;
}
