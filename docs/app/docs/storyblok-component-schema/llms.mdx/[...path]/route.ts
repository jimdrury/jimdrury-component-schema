import { docsRoute } from '@/lib/shared';
import { docsLlms } from '@/lib/source';

export const revalidate = false;
// other paths are 404s, never cached responses
export const dynamicParams = false;

const toServePath = (path: string[]) => {
  if (path.length === 1 && path[0] === 'index.md') {
    return `${docsRoute}.md`;
  }

  return `${docsRoute}/${path.join('/')}`;
};

const toStaticPath = (file: string) => {
  if (file === `${docsRoute}.md`) {
    return [
      'index.md',
    ];
  }

  if (file.startsWith(`${docsRoute}/`)) {
    return decodeURI(file.slice(docsRoute.length + 1)).split('/');
  }

  return decodeURI(file).slice(1).split('/');
};

export async function GET(
  _req: Request,
  {
    params,
  }: RouteContext<'/docs/storyblok-component-schema/llms.mdx/[...path]'>,
) {
  const { path } = await params;
  return (
    (await docsLlms.serve(toServePath(path))) ??
    new Response(null, {
      status: 404,
    })
  );
}

export async function generateStaticParams() {
  const params: {
    path: string[];
  }[] = [];
  for (const file of await docsLlms.files()) {
    // `/llms.txt` and `/llms-full.txt` have their own routes
    if (!/^\/llms(-full)?\.txt$/.test(file)) {
      params.push({
        path: toStaticPath(file),
      });
    }
  }
  return params;
}
