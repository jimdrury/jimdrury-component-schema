import { withMicrofrontends } from '@vercel/microfrontends/next/config';
import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

const docsRoute = '/docs/storyblok-component-schema';

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: '/',
        destination: docsRoute,
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: `${docsRoute}/index.md`,
        destination: `${docsRoute}/llms.mdx/index.md`,
      },
      {
        source: `${docsRoute}/:path*.md`,
        destination: `${docsRoute}/llms.mdx/:path*.md`,
      },
      {
        source: `${docsRoute}/:path*.txt`,
        destination: `${docsRoute}/llms.mdx/:path*.txt`,
      },
    ];
  },
};

export default withMicrofrontends(withMDX(config));
