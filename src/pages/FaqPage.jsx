import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import PublicPageShell from '../components/PublicPageShell';

const FAQS = [
  {
    q: 'How do I create a B-Smart account?',
    a: 'Download the app or open B-Smart in your browser, tap Sign Up, and register with your email or Google account. You can switch between a member account and a vendor account later from Settings.',
  },
  {
    q: 'What\'s the difference between a member account and a vendor account?',
    a: 'A member account lets you post, follow creators, chat, and shop the marketplace. A vendor account adds a storefront — you can list products or services, run promotions, and manage incoming orders.',
  },
  {
    q: 'How does the wallet and coins system work?',
    a: 'Your B-Smart wallet holds coins you\'ve earned or purchased. Coins can be applied toward marketplace orders — if your coin balance doesn\'t cover the full order, the remainder is paid via Razorpay. Watching reels can also earn you coins as a reward.',
  },
  {
    q: 'How will I know when my order is confirmed or shipped?',
    a: 'You\'ll get an in-app notification and an email the moment your order is confirmed, and again at every status change (processing, shipped, delivered). If you\'ve added a phone number, you\'ll also get a WhatsApp message with your invoice attached.',
  },
  {
    q: 'Can I cancel an order?',
    a: 'Yes, as long as the seller hasn\'t marked it shipped yet. Go to Orders → Order Details and tap Cancel. Any amount paid is refunded automatically — see our Refund Policy for details.',
  },
  {
    q: 'How do I pin a post to my profile?',
    a: 'Open any image post you own, tap the options menu, and select Pin. You can pin up to 3 posts — they\'ll always show first on your profile\'s Moments strip.',
  },
  {
    q: 'What are reel and post insights?',
    a: 'Insights show you real numbers behind your content — total views, unique viewers, completion rate, who\'s liking and watching (by gender/age/location where available), and for reels, an audience retention curve showing exactly where viewers drop off.',
  },
  {
    q: 'How do I report a post, message, or user?',
    a: 'Use the Report option available on any post, reel, comment, message, or profile. Our moderation team reviews every report. For anything involving the safety of a minor, you can also email us directly — see our Child Safety Standards page.',
  },
  {
    q: 'I\'m a vendor — how do I promote my products?',
    a: 'From your storefront, you can promote individual reels to reach more potential customers, or tag products directly in your posts. Check Analytics in your vendor dashboard to see how a promotion is performing.',
  },
  {
    q: 'How do I delete my account?',
    a: 'Go to Settings → Account and choose Delete Account. This is permanent. If you just want a break, you can deactivate your account instead, which keeps your data but hides your profile.',
  },
];

const FaqItem = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-gray-100 dark:border-gray-800 py-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between text-left gap-3"
      >
        <span className="font-medium text-gray-900 dark:text-white text-sm">{q}</span>
        <ChevronDown size={18} className={`shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <p className="mt-2 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{a}</p>}
    </div>
  );
};

const FaqPage = () => (
  <PublicPageShell title="Frequently Asked Questions">
    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
      Answers to common questions about using B-Smart. Still stuck? Reach out
      on our <a href="/contact" className="text-[#fa3f5e] underline">Contact page</a>.
    </p>
    <div>
      {FAQS.map((item) => (
        <FaqItem key={item.q} q={item.q} a={item.a} />
      ))}
    </div>
  </PublicPageShell>
);

export default FaqPage;
