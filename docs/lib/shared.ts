import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Component Schema';
export const docsRoute = '/';
export const docsImageRoute = '/og/docs';
export const docsBasePath = '/docs/storyblok-component-schema';

export const gitConfig = {
  user: 'jimdrury',
  repo: 'jimdrury-component-schema',
  branch: 'main',
};

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [
    ...page.slugs,
    'image.png',
  ];

  return {
    segments,
    url: `${docsBasePath}${getImageUrl(segments, page.locale)}`,
  };
}

export function getPageMarkdownUrl(url: string) {
  return url === '/' ? '/index.md' : `${url}.md`;
}
