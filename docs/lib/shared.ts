import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Component Schema';
export const docsRoute = '/docs/storyblok-component-schema';
export const docsImageRoute = `${docsRoute}/og`;
export const docsSearchRoute = `${docsRoute}/api/search`;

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
    url: getImageUrl(segments, page.locale),
  };
}

export function getPageMarkdownUrl(url: string) {
  return url === docsRoute ? `${docsRoute}/index.md` : `${url}.md`;
}
