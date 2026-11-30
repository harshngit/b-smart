import React from 'react';
import PublicPageShell from '../components/PublicPageShell';

const AboutPage = () => (
  <PublicPageShell title="About B-Smart">
    <div className="prose prose-sm dark:prose-invert max-w-none space-y-4 text-gray-700 dark:text-gray-200">
      <p>
        B-Smart is a social commerce platform built by RuVees IT Solution Pvt Ltd,
        designed around a simple idea: the line between "social media" and
        "marketplace" shouldn't exist. On B-Smart, the same place you share a
        reel, follow a creator, or chat with a friend is also where you
        discover vendors, browse products, and place an order — without
        bouncing between five different apps to do it.
      </p>

      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">Why we built it</h2>
      <p>
        Independent sellers and creators in India have always had to stitch
        together their own toolkit — one app for posting content, another for
        taking payments, a third for managing orders, and endless manual
        follow-ups over WhatsApp for delivery updates. We built B-Smart to
        put all of that in one place: a social feed, a storefront, a wallet,
        and order management that actually talks to each other.
      </p>

      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">What you can do on B-Smart</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Share posts, reels, and tweets, and build a following</li>
        <li>Pin your best posts to the top of your profile</li>
        <li>Check real insights on your content — views, retention, and who's watching</li>
        <li>Set up a vendor storefront and list products with pricing variants</li>
        <li>Promote posts and reels to reach more customers</li>
        <li>Buy and sell through an integrated marketplace with wallet, coins, and secure payments</li>
        <li>Get order confirmations, status updates, and invoices by email or WhatsApp</li>
        <li>Message buyers, sellers, and followers directly in the app</li>
      </ul>

      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">Our approach</h2>
      <p>
        We'd rather ship something real and keep improving it than promise a
        feature list we can't back up. Every feature on B-Smart — from the
        wallet to reel insights to order tracking — is built to actually work
        end-to-end, not just look good in a screenshot.
      </p>

      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mt-6">Get in touch</h2>
      <p>
        Questions, partnership inquiries, or just want to say hello? Reach us
        at <a href="mailto:info@ruvees.in" className="text-[#fa3f5e] underline">info@ruvees.in</a>.
      </p>
    </div>
  </PublicPageShell>
);

export default AboutPage;
