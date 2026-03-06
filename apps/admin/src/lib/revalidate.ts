export async function revalidatePost(slug: string) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_WEB_URL}/api/revalidate?secret=${process.env.REVALIDATE_TOKEN}&slug=${slug}`,
      { method: 'POST' }
    );
    
    if (!res.ok) {
      console.error('Failed to revalidate:', await res.text());
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Revalidate error:', error);
    return false;
  }
}
