import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { Post } from '@the-blogger/shared';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <article className="bg-surface rounded-lg p-6 border border-border hover:shadow-lg transition-shadow">
      <div className="flex items-center gap-4 text-sm text-text-muted mb-3">
        <time>{formatDate(post.publishedAt || post.createdAt)}</time>
        <span>•</span>
        <span>{post.readingTime}</span>
        <span>•</span>
        <span>{post.views?.toLocaleString() || 0} views</span>
      </div>

      <h2 className="text-xl font-semibold mb-2">
        <Link href={`/blog/${post.slug}`} className="text-text-heading hover:text-primary">
          {post.title}
        </Link>
      </h2>

      <p className="text-text-muted mb-4 line-clamp-2">{post.excerpt}</p>

      <div className="flex flex-wrap gap-2">
        {post.tags?.map((tag) => (
          <Link
            key={tag}
            href={`/tag/${tag}`}
            className="px-3 py-1 bg-gray-100 rounded text-sm text-text-muted hover:bg-primary hover:text-white transition-colors"
          >
            #{tag}
          </Link>
        ))}
      </div>
    </article>
  );
}
