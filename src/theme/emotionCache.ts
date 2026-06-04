import createCache, { type EmotionCache } from '@emotion/cache';
import { prefixer } from 'stylis';
import rtlPlugin from 'stylis-plugin-rtl';

/**
 * Emotion caches per direction. The RTL cache runs the stylis RTL plugin
 * so MUI's physical CSS properties are flipped automatically.
 */
const ltrCache = createCache({ key: 'mui-ltr', stylisPlugins: [prefixer] });
const rtlCache = createCache({ key: 'mui-rtl', stylisPlugins: [prefixer, rtlPlugin] });

export function getEmotionCache(direction: 'ltr' | 'rtl'): EmotionCache {
  return direction === 'rtl' ? rtlCache : ltrCache;
}
