// Static blog content — genuinely specific to B-Smart's real features, not
// generic filler. No CMS/backend model needed for a handful of articles
// that don't change often; a static array is the right size of solution.

const blogPosts = [
  {
    slug: 'getting-started-selling-on-bsmart',
    title: 'Getting Started: How to Sell on B-Smart\'s Marketplace',
    date: '2026-10-02',
    excerpt: 'A practical walkthrough of setting up your storefront, listing products with pricing variants, and getting your first order.',
    sections: [
      {
        paragraphs: [
          'If you\'re a small seller or service provider, setting up shop on B-Smart takes a few minutes, not days. Here\'s what the process actually looks like.',
        ],
      },
      {
        heading: 'Switch to a vendor account',
        paragraphs: [
          'From Settings, switch your account type to vendor. This unlocks your storefront, product listings, and the vendor dashboard where orders and analytics live. You can keep posting and following as a member at the same time — it\'s one account, not a separate app.',
        ],
      },
      {
        heading: 'List your first product',
        paragraphs: [
          'Each product can have multiple pricing variants — for example, different sizes, package durations, or service tiers, each with its own price, optional description, and its own set of images. If a variant doesn\'t need an hours/duration field, leave it blank rather than guessing a number; it\'s genuinely optional.',
          'Add clear photos for each variant. Listings with real photos convert far better than a single generic product shot.',
        ],
      },
      {
        heading: 'Getting your first order',
        paragraphs: [
          'Once a customer places an order, you\'ll see it land in your vendor dashboard with a fulfillment checklist — confirm items, mark as packed, add courier and tracking details, then mark shipped. The buyer gets notified automatically at every step, by email and WhatsApp if they\'ve shared a phone number, including an invoice attached to their order confirmation.',
        ],
      },
      {
        heading: 'Promote to reach more customers',
        paragraphs: [
          'Once you\'re comfortable with orders, try promoting a reel or post that features your product. Promoted content gets its own insights — views, completion rate, and likes breakdown — so you can tell what\'s actually working rather than guessing.',
        ],
      },
    ],
  },
  {
    slug: 'growing-your-audience-as-a-creator',
    title: 'Growing Your Audience as a Creator on B-Smart',
    date: '2026-10-09',
    excerpt: 'Posts, reels, pinned content, and the insights that actually tell you what\'s working.',
    sections: [
      {
        paragraphs: [
          'Whether you post reels, photos, or short updates, growing a following on B-Smart comes down to a few things that are easy to overlook.',
        ],
      },
      {
        heading: 'Pin your best work',
        paragraphs: [
          'You can pin up to 3 of your own image posts — they show first in your profile\'s Moments strip, so new visitors see your strongest content before anything else. Pick posts that represent you well, not just your most recent ones.',
        ],
      },
      {
        heading: 'Use insights, not guesswork',
        paragraphs: [
          'Every post and reel you own has a View Insights option showing real numbers: total views, unique viewers, likes and comments broken down by gender and age where available, and for reels, an audience retention curve — exactly what percentage of viewers are still watching at 10%, 20%, all the way to completion.',
          'Your account-level Insights page goes further: a content library across everything you\'ve posted, follower growth over the last 30 days, and a posting-time heatmap showing when your reel viewers are actually most active, by day and hour.',
        ],
      },
      {
        heading: 'Reels specifically',
        paragraphs: [
          'A reel\'s first few seconds matter more than almost anything else — your retention curve will usually show the steepest drop-off right at the start. If your "hook retention" (how many people are still watching 10% in) is low, that\'s the first thing worth fixing before anything else about the video.',
        ],
      },
    ],
  },
  {
    slug: 'understanding-wallet-and-coins',
    title: 'Understanding B-Smart\'s Wallet and Coins',
    date: '2026-10-16',
    excerpt: 'How coins work, how they\'re earned, and how they combine with Razorpay for marketplace payments.',
    sections: [
      {
        paragraphs: [
          'B-Smart\'s wallet is simpler than it might look at first — here\'s the short version.',
        ],
      },
      {
        heading: 'How you earn coins',
        paragraphs: [
          'One way to earn coins is by watching reels — complete watching one and you\'re rewarded automatically. Coins also come from other in-app activities and promotions over time.',
        ],
      },
      {
        heading: 'Spending coins on orders',
        paragraphs: [
          'When you check out, your available coins are applied to the order first. If your coin balance doesn\'t fully cover the total, the remaining amount is charged through Razorpay — you\'ll see exactly how the split works before you confirm payment, so there\'s no surprise at checkout.',
        ],
      },
      {
        heading: 'If you cancel or get refunded',
        paragraphs: [
          'Coins used toward a cancelled or refunded order are credited straight back to your wallet, instantly — not held in some pending state. Any portion paid via Razorpay follows standard bank refund timing, usually 5–7 business days.',
        ],
      },
    ],
  },
  {
    slug: 'buyers-guide-shopping-safely',
    title: 'A Buyer\'s Guide to Shopping Safely on B-Smart',
    date: '2026-10-23',
    excerpt: 'What to look for before you order, and what to do if something goes wrong.',
    sections: [
      {
        paragraphs: [
          'B-Smart\'s marketplace connects you directly with independent vendors, which means a little buyer awareness goes a long way — same as shopping from any independent seller.',
        ],
      },
      {
        heading: 'Before you order',
        paragraphs: [
          'Check the vendor\'s profile and existing posts — an established presence with real content and followers is a good sign. Read the product listing carefully, including whether an item is marked non-refundable (perishables, custom orders, and already-delivered digital services sometimes are, and vendors must state this clearly).',
        ],
      },
      {
        heading: 'Paying for an order',
        paragraphs: [
          'You can pay with wallet coins, Razorpay, or a mix of both. Your shipping address and phone number are used to keep you updated — you\'ll get a confirmation the moment an order is placed, and a status update (plus an invoice) at every step after that.',
        ],
      },
      {
        heading: 'If something goes wrong',
        paragraphs: [
          'You can cancel freely before an order ships, with an automatic refund. After shipping, contact the vendor directly through chat first — most issues get resolved that way. If you don\'t hear back, or there\'s a serious problem, reach our support team directly and include your order number.',
        ],
      },
    ],
  },
  {
    slug: 'reels-tips-for-more-views',
    title: 'Reels on B-Smart: Tips to Get More Views and Completions',
    date: '2026-10-30',
    excerpt: 'How viewing actually gets tracked, and what the numbers are really telling you.',
    sections: [
      {
        paragraphs: [
          'Every reel view on B-Smart is tracked individually — not just a lifetime counter, but a real per-viewer record of how far into the video someone actually watched. That data is what powers your retention curve and view rewards.',
        ],
      },
      {
        heading: 'What "completion" actually means',
        paragraphs: [
          'A view counts as completed once a viewer has watched roughly 95% of your reel. Completed views matter more than raw view count — they\'re a much stronger signal that your content is actually landing, and they\'re what unlocks the coin reward for viewers.',
        ],
      },
      {
        heading: 'Reading your retention curve',
        paragraphs: [
          'Your post insights page shows retention at 10% intervals through the video, alongside a platform-wide average for comparison. If your curve sits well below the average early on, the opening few seconds need work. If it tracks close to average but falls off sharply near the end, your content might simply be a bit longer than it needs to be.',
        ],
      },
      {
        heading: 'Best time to post',
        paragraphs: [
          'Your account Insights page includes a posting-time heatmap built from real viewer activity on your own reels, broken down by day of week and hour — use it instead of generic "best time to post" advice, since it reflects your actual audience, not an average internet user.',
        ],
      },
    ],
  },
  {
    slug: 'how-order-updates-reach-you',
    title: 'How B-Smart Keeps Your Marketplace Orders Updated',
    date: '2026-11-06',
    excerpt: 'Email, in-app, and WhatsApp — how order confirmations, status changes, and invoices actually get delivered.',
    sections: [
      {
        paragraphs: [
          'Nobody likes placing an order and then wondering if it actually went through. Here\'s exactly what happens behind the scenes on B-Smart after you check out.',
        ],
      },
      {
        heading: 'The moment you place an order',
        paragraphs: [
          'As soon as payment is confirmed — whether via wallet coins, Razorpay, or a mix of both — you get an in-app notification and an email confirming your order, itemized with what you bought. If you\'ve added a phone number to your shipping address, you\'ll also get a WhatsApp message with the same summary and your invoice attached as a PDF, generated fresh for that specific order.',
        ],
      },
      {
        heading: 'Every status change after that',
        paragraphs: [
          'When the seller confirms, packs, ships, or marks your order delivered, you get notified again — in-app and by email, and by WhatsApp if applicable. Sellers can turn off customer notifications for a specific order in edge cases, but this is on by default for every order.',
        ],
      },
      {
        heading: 'Why this matters for vendors too',
        paragraphs: [
          'If you\'re selling on B-Smart, this isn\'t just a convenience for buyers — it means you don\'t have to manually message every customer with updates. The moment you update an order\'s status from your dashboard, your customer already knows.',
        ],
      },
    ],
  },
];

export default blogPosts;
