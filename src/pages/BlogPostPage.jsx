import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import PublicPageShell from '../components/PublicPageShell';
import blogPosts from '../data/blogPosts';

const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const BlogPostPage = () => {
  const { slug } = useParams();
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) return <Navigate to="/blog" replace />;

  return (
    <PublicPageShell title="B-Smart Blog">
      <Link to="/blog" className="text-xs text-[#fa3f5e] hover:underline">&larr; All articles</Link>
      <time className="block text-xs text-gray-400 mt-3">{formatDate(post.date)}</time>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mt-1 mb-6">{post.title}</h1>

      <div className="prose prose-sm dark:prose-invert max-w-none space-y-4 text-gray-700 dark:text-gray-200">
        {post.sections.map((section, i) => (
          <div key={i}>
            {section.heading && (
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6 mb-2">{section.heading}</h2>
            )}
            {section.paragraphs.map((p, j) => (
              <p key={j} className="mb-3">{p}</p>
            ))}
          </div>
        ))}
      </div>
    </PublicPageShell>
  );
};

export default BlogPostPage;
