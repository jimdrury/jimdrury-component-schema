import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

const basePath = '/docs/storyblok-component-schema';

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  basePath,
  async redirects() {
    return [
      {
        source: '/',
        destination: basePath,
        permanent: false,
        basePath: false,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/index.md',
        destination: '/llms.mdx/index.md',
      },
      {
        source: '/:path*.md',
        destination: '/llms.mdx/:path*.md',
      },
      {
        source: '/:path*.txt',
        destination: '/llms.mdx/:path*.txt',
      },
    ];
  },
};

export default withMDX(config);
