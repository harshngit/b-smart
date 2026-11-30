import React from 'react';
import { Mail, MessageCircle, ShieldAlert } from 'lucide-react';
import PublicPageShell from '../components/PublicPageShell';

const ContactPage = () => (
  <PublicPageShell title="Contact Us">
    <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
      We're a small team, but we read every message. Here's the fastest way
      to reach us depending on what you need.
    </p>

    <div className="space-y-4">
      <div className="flex items-start gap-3 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <Mail size={20} className="text-[#fa3f5e] shrink-0 mt-0.5" />
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm">General support</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Account issues, orders, payments, or anything else —
            email <a href="mailto:info@ruvees.in" className="text-[#fa3f5e] underline">info@ruvees.in</a> and
            we'll get back to you as soon as we can.
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <MessageCircle size={20} className="text-[#fa3f5e] shrink-0 mt-0.5" />
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm">In the app</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            If you're already logged in, go to Settings → Help &amp; Support to raise a
            ticket directly or browse our FAQ.
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <ShieldAlert size={20} className="text-[#fa3f5e] shrink-0 mt-0.5" />
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Trust &amp; Safety</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            To report content or behavior that endangers a child, or any
            urgent safety concern, email <a href="mailto:info@ruvees.in" className="text-[#fa3f5e] underline">info@ruvees.in</a> directly.
            See our <a href="/legal/child-safety-standards" className="text-[#fa3f5e] underline">Child Safety Standards</a> for
            more on how reports are handled.
          </p>
        </div>
      </div>
    </div>

    <p className="text-xs text-gray-400 dark:text-gray-500 mt-6">
      B-Smart is operated by RuVees IT Solution Pvt Ltd.
    </p>
  </PublicPageShell>
);

export default ContactPage;
