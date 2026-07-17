import { auth } from '@/auth';
import type { NextRequest } from 'next/server';

const ENGINE =
  process.env.NEXT_PUBLIC_ENGINE_BASE_URL ?? 'http://localhost:8000';

async function proxy(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return new Response(JSON.stringify({ detail: 'not authenticated' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { path } = await params;
  const url = `${ENGINE}/${path.join('/')}${req.nextUrl.search}`;

  const init: RequestInit = {
    method: req.method,
    headers: {
      'X-User-Id': userId,
      'Content-Type': req.headers.get('content-type') ?? 'application/json',
    },
    cache: 'no-store',
  };

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = await req.text();
  }

  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    return new Response(
      JSON.stringify({ detail: `engine unreachable at ${ENGINE}` }),
      { status: 502, headers: { 'Content-Type': 'application/json' } },
    );
  }

  const body = await res.text();
  return new Response(body, {
    status: res.status,
    headers: {
      'Content-Type': res.headers.get('content-type') ?? 'application/json',
    },
  });
}

export {
  proxy as GET,
  proxy as POST,
  proxy as PUT,
  proxy as PATCH,
  proxy as DELETE,
};
