import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, Navigation, Pagination } from 'swiper/modules';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

// Admin-managed hero carousel for the top of the Marketplace page — replaces
// the old hardcoded headline/description/background photos (see
// marketplaceHeroSlideService.js / bsmart_dashboard_dev's "Hero Slides" page).
// Falls back to a single static slide if no admin slides exist yet, so the
// page never shows a blank hero. Each admin slide's photo is shown as a
// right-side cutout (not stretched full-bleed) alongside the real
// products/services/verified-creator stats passed in from Market.jsx.
const FALLBACK_SLIDE = {
  _id: 'fallback',
  title: 'Discover products & services from creators',
  description: 'Exclusive digital drops, masterclasses, physical merchandise, and 1-on-1 consultations directly from top creators.',
  image: { fileUrl: '' },
};

const MarketplaceHeroCarousel = ({ slides, className = '', productsCount = 0, servicesCount = 0, verifiedCreatorsCount = 0 }) => {
  const items = slides?.length ? slides : [FALLBACK_SLIDE];

  return (
    <div className={`hero-carousel group relative overflow-visible rounded-2xl shadow-lg ${className}`}>
      <style>{`
        .hero-carousel .swiper { border-radius: 1rem; overflow: hidden; }
        .hero-carousel .swiper-pagination {
          left: auto !important; right: 0.85rem !important; bottom: 0.85rem !important;
          width: auto !important; display: flex; align-items: center; gap: 6px;
          padding: 6px 10px; border-radius: 999px; background: rgba(0,0,0,0.22); backdrop-filter: blur(2px);
        }
        .hero-carousel .swiper-pagination-bullet {
          width: 7px; height: 7px; margin: 0 !important; background: rgba(255,255,255,0.6); opacity: 1;
          border-radius: 999px; transition: width 0.25s ease, background 0.25s ease;
        }
        .hero-carousel .swiper-pagination-bullet-active { width: 20px; background: #fff; }
      `}</style>
      <Swiper
        modules={[Navigation, Pagination, Autoplay, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        speed={700}
        loop={items.length > 1}
        autoplay={items.length > 1 ? { delay: 5500, disableOnInteraction: false } : false}
        navigation={{ nextEl: '.hero-carousel-next', prevEl: '.hero-carousel-prev' }}
        pagination={{ clickable: true }}
        className="h-[340px] sm:h-[300px]"
      >
        {items.map((slide) => (
          <SwiperSlide key={slide._id}>
            <div className="relative flex h-full w-full flex-col-reverse bg-gradient-to-br from-insta-purple via-[#fa3f5e] to-insta-orange sm:flex-row">
              <div className="relative z-10 flex flex-1 flex-col justify-center gap-3 px-6 py-6 sm:px-10 sm:py-10">
                <h1 className="max-w-md text-2xl font-extrabold leading-tight text-white sm:text-3xl">{slide.title}</h1>
                {slide.description && (
                  <p className="max-w-md text-sm text-white/85">{slide.description}</p>
                )}
                <div className="mt-1 flex flex-wrap gap-2">
                  {productsCount > 0 && (
                    <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-gray-800 shadow-sm">{productsCount}+ Products</span>
                  )}
                  {servicesCount > 0 && (
                    <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-gray-800 shadow-sm">{servicesCount}+ Services</span>
                  )}
                  {verifiedCreatorsCount > 0 && (
                    <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-gray-800 shadow-sm">Verified Creators</span>
                  )}
                </div>
              </div>

              {slide.image?.fileUrl && (
                <div className="relative h-[160px] w-full shrink-0 sm:h-full sm:w-[300px]">
                  <img
                    src={slide.image.fileUrl}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-contain"
                  />
                </div>
              )}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {items.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            className="hero-carousel-prev absolute left-0 top-1/2 z-20 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-700 shadow-lg hover:bg-gray-50"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            className="hero-carousel-next absolute right-0 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full bg-white text-gray-700 shadow-lg hover:bg-gray-50"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}
    </div>
  );
};

export default MarketplaceHeroCarousel;
