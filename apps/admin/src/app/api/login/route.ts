import { getSession } from '@/lib/session';

export async function POST(request: Request) {
  try {
    const { token, user } = await request.json();
    
    const session = await getSession();
    session.token = token;
    session.user = user;
    await session.save();
    
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: 'Failed to login' }, { status: 500 });
  }
}
