import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import bsmartIcon from '../assets/bsmart_logo.png';

// Shared chrome for public, unauthenticated marketing pages (About, FAQ,
// Contact, Blog) — same header/footer pattern PublicPolicyPage.jsx already
// uses for Terms/Privacy, so the whole public site reads as one place.
const PublicPageShell = ({ title, children }) => (
  <div className="min-h-screen bg-white dark:bg-black flex flex-col">
    <div className="sticky top-0 bg-white dark:bg-black border-b border-gray-100 dark:border-gray-800 px-4 py-3 flex items-center gap-3 z-10">
      <Link to="/" className="text-gray-800 dark:text-white p-1">
        <ArrowLeft size={20} />
      </Link>
      <img src={bsmartIcon} alt="B-Smart" className="w-8 h-8 object-contain flex-shrink-0" />
      <h1 className="text-base font-semibold dark:text-white">{title}</h1>
    </div>

    <div className="max-w-2xl mx-auto px-5 py-8 w-full flex-1">
      {children}
    </div>

    <footer className="border-t border-gray-100 dark:border-gray-800 px-5 py-6 text-center text-xs text-gray-400 dark:text-gray-500">
      <nav className="flex flex-wrap justify-center gap-x-4 gap-y-1 mb-3">
        <Link to="/about" className="hover:text-[#fa3f5e]">About</Link>
        <Link to="/blog" className="hover:text-[#fa3f5e]">Blog</Link>
        <Link to="/faq" className="hover:text-[#fa3f5e]">FAQ</Link>
        <Link to="/contact" className="hover:text-[#fa3f5e]">Contact</Link>
        <Link to="/legal/terms" className="hover:text-[#fa3f5e]">Terms</Link>
        <Link to="/legal/privacy" className="hover:text-[#fa3f5e]">Privacy</Link>
        <Link to="/legal/refund" className="hover:text-[#fa3f5e]">Refund Policy</Link>
      </nav>
      <p>&copy; {new Date().getFullYear()} RuVees IT Solution Pvt Ltd. All rights reserved.</p>
    </footer>
  </div>
);

export default PublicPageShell;
