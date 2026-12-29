import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const expectedSecret = process.env.REVALIDATE_SECRET;
  const providedSecret = request.headers.get('x-revalidate-secret');

  if (!expectedSecret || providedSecret !== expectedSecret) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized revalidation request' },
      { status: 401 }
    );
  }

  let body: { tags?: unknown } = {};
  try {
    body = (await request.json()) as { tags?: unknown };
  } catch {
    return NextResponse.json(
      { success: false, message: 'Invalid JSON body' },
      { status: 400 }
    );
  }

  const tags = Array.isArray(body.tags)
    ? body.tags.filter((tag): tag is string => typeof tag === 'string' && tag.trim().length > 0)
    : [];

  for (const tag of tags) {
    revalidateTag(tag);
  }

  return NextResponse.json({
    success: true,
    revalidated: true,
    tags,
  });
}
