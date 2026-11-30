import React from 'react';
import { Link } from 'react-router-dom';
import PublicPageShell from '../components/PublicPageShell';
import blogPosts from '../data/blogPosts';

const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const BlogPage = () => {
  const posts = [...blogPosts].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <PublicPageShell title="B-Smart Blog">
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        Guides and tips for creators, vendors, and shoppers using B-Smart.
      </p>
      <div className="space-y-6">
        {posts.map((post) => (
          <Link
            key={post.slug}
            to={`/blog/${post.slug}`}
            className="block p-4 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-[#fa3f5e]/40 transition-colors"
          >
            <time className="text-xs text-gray-400">{formatDate(post.date)}</time>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white mt-1">{post.title}</h2>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1.5">{post.excerpt}</p>
          </Link>
        ))}
      </div>
    </PublicPageShell>
  );
};

export default BlogPage;
