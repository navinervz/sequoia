import en from '@/content/en';
import fa from '@/content/fa';
export const locales = ['en', 'fa'] as const;
export type Locale = (typeof locales)[number];
export const getDict = (l: string) => (l === 'fa' ? fa : en);
export type Audience = 'owner' | 'builder';
