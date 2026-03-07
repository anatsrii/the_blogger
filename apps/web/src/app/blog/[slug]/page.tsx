import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPost, getAllPosts } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import MarkdownRenderer from '@/components/MarkdownRenderer';

interface Props {
  params: { slug: string };
}

export const revalidate = 60; // ISR: revalidate every 60 seconds

export async function generateStaticParams() {
  const { posts } = await getAllPosts();
  return posts.map((post: any) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { post } = await getPost(params.slug);
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    
    // Generate dynamic OG image
    const ogImage = `${baseUrl}/api/og?title=${encodeURIComponent(post.title)}&excerpt=${encodeURIComponent(post.excerpt?.slice(0, 100) || '')}`;
    
    return {
      title: `${post.title} | The Blogger`,
      description: post.excerpt,
      openGraph: {
        title: post.metaTitle || post.title,
        description: post.metaDescription || post.excerpt,
        images: post.coverImage ? [post.coverImage] : [ogImage],
        type: 'article',
        publishedTime: post.publishedAt,
        authors: ['P\' Jane'],
        tags: post.tags,
      },
      twitter: {
        card: 'summary_large_image',
        title: post.metaTitle || post.title,
        description: post.metaDescription || post.excerpt,
        images: post.coverImage ? [post.coverImage] : [ogImage],
      },
    };
  } catch {
    return {
      title: 'Post Not Found | The Blogger',
    };
  }
}

export default async function PostPage({ params }: Props) {
  try {
    const { post } = await getPost(params.slug);

    return (
      <article>
        <header className="text-center mb-12 pb-8 border-b border-border">
          <div className="flex items-center justify-center gap-4 text-sm text-text-muted mb-4">
            <time>{formatDate(post.publishedAt)}</time>
            <span>•</span>
            <span>{post.readingTime}</span>
            <span>•</span>
            <span>{post.views?.toLocaleString() || 0} views</span>
          </div>

          <h1 className="text-4xl font-bold mb-4">{post.title}</h1>

          {post.excerpt && (
            <p className="text-xl text-text-muted max-w-2xl mx-auto">
              {post.excerpt}
            </p>
          )}

          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {post.tags?.map((tag: string) => (
              <a
                key={tag}
                href={`/tag/${tag}`}
                className="px-3 py-1 bg-gray-100 rounded text-sm text-text-muted hover:bg-primary hover:text-white transition-colors"
              >
                #{tag}
              </a>
            ))}
          </div>
        </header>

        {post.coverImage && (
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full max-h-96 object-cover rounded-lg shadow-lg mb-12"
          />
        )}

        <MarkdownRenderer content={post.content} />
      </article>
    );
  } catch {
    notFound();
  }
}
