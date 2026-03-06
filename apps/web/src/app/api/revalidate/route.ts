import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get('secret');
  const slug = request.nextUrl.searchParams.get('slug');

  if (secret !== process.env.REVALIDATE_TOKEN) {
    return Response.json({ message: 'Invalid token' }, { status: 401 });
  }

  if (!slug) {
    return Response.json({ message: 'Missing slug' }, { status: 400 });
  }

  try {
    // Revalidate the specific post
    await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/blog/${slug}`, {
      method: 'HEAD',
    });
    
    return Response.json({ 
      revalidated: true, 
      slug,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return Response.json({ 
      message: 'Error revalidating', 
      error: (error as Error).message 
    }, { status: 500 });
  }
}
