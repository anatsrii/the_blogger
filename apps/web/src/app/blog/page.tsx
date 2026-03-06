import { getPosts } from '@/lib/api';
import PostCard from '@/components/PostCard';

export const revalidate = 60; // ISR: revalidate every 60 seconds

export const metadata = {
  title: 'All Posts | The Blogger',
  description: 'Browse all blog posts',
};

export default async function BlogPage() {
  const { posts } = await getPosts({ limit: 100 });

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">All Posts</h1>
      
      {posts.length === 0 ? (
        <p className="text-text-muted">No posts found.</p>
      ) : (
        <div className="space-y-6">
          {posts.map((post: any) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
