import { getPosts } from '@/lib/api';
import PostCard from '@/components/PostCard';

export const revalidate = 60; // ISR: revalidate every 60 seconds

export default async function Home() {
  const { posts } = await getPosts({ limit: 10 });

  return (
    <div>
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Latest Posts</h1>
        <p className="text-text-muted text-lg">Thoughts, stories, and ideas</p>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-text-muted">No posts yet. Check back soon!</p>
        </div>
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
