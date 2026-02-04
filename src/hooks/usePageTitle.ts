import { useEffect } from 'react';
import { PAGE_TITLES } from '../lib/routes';

export function usePageTitle(page: string) {
  useEffect(() => {
    const title = PAGE_TITLES[page] || 'MindAtlas - Your Journey to Mental Wellness';
    document.title = title;
  }, [page]);
}
