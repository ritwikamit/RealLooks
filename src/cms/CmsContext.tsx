import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_CMS_CONTENT } from './defaultContent';
import { CmsContent } from '../types';

interface CmsContextValue {
  content: CmsContent;
  setContent: React.Dispatch<React.SetStateAction<CmsContent>>;
  refreshContent: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue>({
  content: DEFAULT_CMS_CONTENT,
  setContent: () => {},
  refreshContent: async () => {},
});

function mergeCmsContent(incoming: Partial<CmsContent> | null | undefined): CmsContent {
  if (!incoming || typeof incoming !== 'object') return DEFAULT_CMS_CONTENT;
  return {
    ...DEFAULT_CMS_CONTENT,
    ...incoming,
    photos: {
      ...DEFAULT_CMS_CONTENT.photos,
      ...(incoming.photos || {}),
    },
    reels: Array.isArray(incoming.reels) && incoming.reels.length > 0
      ? incoming.reels
      : DEFAULT_CMS_CONTENT.reels,
    gallery: Array.isArray(incoming.gallery) && incoming.gallery.length > 0
      ? incoming.gallery
      : DEFAULT_CMS_CONTENT.gallery,
    stylists: Array.isArray(incoming.stylists) && incoming.stylists.length > 0
      ? incoming.stylists
      : DEFAULT_CMS_CONTENT.stylists,
    reviews: Array.isArray(incoming.reviews) && incoming.reviews.length > 0
      ? incoming.reviews
      : DEFAULT_CMS_CONTENT.reviews,
  };
}

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<CmsContent>(DEFAULT_CMS_CONTENT);

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch('/api/cms/content');
      if (!res.ok) return;
      const data = (await res.json()) as { content?: Partial<CmsContent> | null };
      if (data?.content) {
        setContent(mergeCmsContent(data.content));
      }
    } catch {
      // Keep default fallback content
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  return (
    <CmsContext.Provider value={{ content, setContent, refreshContent }}>
      {children}
    </CmsContext.Provider>
  );
};

export function useCms() {
  return useContext(CmsContext);
}
