import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const isInternal = (link) => typeof link === 'string' && link.startsWith('/');

// Matches the Tailwind `sm` breakpoint — below it every card just stacks in
// a single column (the bento shape only makes sense once there's room for
// 2-3 columns side by side).
const useIsDesktop = () => {
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 640);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const handler = (e) => setIsDesktop(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return isDesktop;
};

// One promo card — renders over its uploaded image if present, otherwise as
// a flat color card (e.g. a rewards/wallet promo with no photo). `theme`
// picks white vs dark text so either works legibly. `aspectClass` is passed
// in fully resolved by the parent (an empty string for hero/mid/side slots
// that are already pinned by the grid's explicit row span — giving those an
// aspect-ratio too makes their preferred height override that row span and
// spill into the row below, which is what caused the stacked mid cards to
// visually overlap). `compact` is true for the two short stacked mid cards —
// they get smaller type/padding/button so the content actually fits inside a
// single 117px row instead of overflowing past the card's own bottom edge
// (which is what made the button look like it was "escaping" the card).
const BannerCard = ({ banner, area, aspectClass, compact }) => {
  const isDark = banner.theme !== 'light';
  const hasImage = !!banner.image?.fileUrl;
  const internal = isInternal(banner.ctaLink);
  const Wrapper = internal ? Link : 'a';
  const wrapperProps = internal
    ? { to: banner.ctaLink }
    : { href: banner.ctaLink, target: '_blank', rel: 'noopener noreferrer' };

  return (
    <Wrapper
      {...wrapperProps}
      style={{ backgroundColor: banner.backgroundColor || (hasImage ? '#1a1a1a' : '#fa3f5e'), gridArea: area }}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-lg ${compact ? 'p-4' : 'p-5'} ${aspectClass}`}
    >
      {hasImage && (
        <>
          <img
            src={banner.image.fileUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className={`absolute inset-0 ${isDark ? 'bg-black/35' : 'bg-white/20'}`} />
        </>
      )}
      <div className={`relative z-10 min-h-0 ${isDark ? 'text-white' : 'text-gray-900'}`}>
        <p className={`font-semibold opacity-90 ${compact ? 'text-[10px]' : 'text-xs'}`}>{banner.title}</p>
        <p className={`font-extrabold leading-tight ${compact ? 'mt-0.5 text-lg' : 'mt-1 text-2xl'}`}>{banner.highlight}</p>
        {!compact && banner.description && <p className="mt-1 text-xs opacity-80">{banner.description}</p>}
      </div>
      <span
        className={`relative z-10 inline-flex w-fit flex-shrink-0 items-center gap-1.5 rounded-full font-bold transition-colors ${
          compact ? 'mt-2 px-2.5 py-1 text-[10.5px]' : 'mt-4 px-3.5 py-2 text-xs'
        } ${isDark ? 'bg-white text-gray-900 group-hover:bg-gray-100' : 'bg-gray-900 text-white group-hover:opacity-90'}`}
      >
        {banner.ctaText || 'Explore Deals'} <ArrowRight size={compact ? 11 : 13} />
      </span>
    </Wrapper>
  );
};

const CHUNK_SIZE = 4;

// Groups of up to 4 banners always lay out the same way as the reference
// design: a tall "hero" card on the left, two small cards stacked in the
// middle, and a tall "side" card on the right. Fewer than 4 banners in the
// last group degrade gracefully instead of leaving empty gaps.
// Hero/mid/side slots in a full group have both width (from the column
// track) and height (from the row span) fixed by the grid itself, so a
// photo never has to stretch to an extreme ratio to fill them. A lone or
// paired banner has no row span to anchor to, so those fall back to a
// sane aspect ratio instead of a fixed pixel height — which is what was
// causing a single full-width banner to flatten into a tall, stretched strip.
const chunkLayout = (count) => {
  if (count >= 4) {
    return {
      areas: ['hero', 'mid1', 'mid2', 'side'],
      style: { gridTemplateColumns: '2fr 1fr 1fr', gridTemplateRows: 'repeat(2, 117px)', gridTemplateAreas: '"hero mid1 side" "hero mid2 side"' },
      aspectClasses: ['', '', '', ''],
    };
  }
  if (count === 3) {
    return {
      areas: ['hero', 'mid1', 'mid2'],
      style: { gridTemplateColumns: '2fr 1fr', gridTemplateRows: 'repeat(2, 117px)', gridTemplateAreas: '"hero mid1" "hero mid2"' },
      aspectClasses: ['', '', ''],
    };
  }
  if (count === 2) {
    return {
      areas: ['a', 'b'],
      style: { gridTemplateColumns: '1fr 1fr', gridTemplateRows: 'auto', gridTemplateAreas: '"a b"' },
      aspectClasses: ['aspect-[2/1]', 'aspect-[2/1]'],
    };
  }
  return {
    areas: ['a'],
    style: { gridTemplateColumns: '1fr', gridTemplateRows: 'auto', gridTemplateAreas: '"a"' },
    aspectClasses: ['aspect-[3/1]'],
  };
};

const MarketplacePromoBanners = ({ banners, title = 'Deals & Offers' }) => {
  const isDesktop = useIsDesktop();
  if (!banners?.length) return null;

  const chunks = [];
  for (let i = 0; i < banners.length; i += CHUNK_SIZE) chunks.push(banners.slice(i, i + CHUNK_SIZE));

  return (
    <section className="mb-10">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">{title}</h2>
      <div className="space-y-4">
        {chunks.map((chunk, idx) => {
          const layout = isDesktop ? chunkLayout(chunk.length) : null;
          return (
            <div key={idx} className="grid grid-cols-1 gap-4" style={layout?.style}>
              {chunk.map((banner, i) => {
                const area = layout?.areas[i];
                return (
                  <BannerCard
                    key={banner._id}
                    banner={banner}
                    area={area}
                    aspectClass={layout ? layout.aspectClasses[i] : 'aspect-[2/1]'}
                    compact={area === 'mid1' || area === 'mid2'}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default MarketplacePromoBanners;
