"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { FaInstagram } from "react-icons/fa6";

type Reel = {
  id: string; // Instagram reel shortcode
  thumbnail: string;
  title: string;
  subtitle: string;
  badge: string;
  featured?: boolean;
};

const INSTAGRAM_URL = "https://www.instagram.com/try_my_style_/";

// To add a reel: open it on Instagram, copy the code after /reel/ in the URL,
// and save its cover image to /public/reels.
const reels: Reel[] = [
  { id: "DYza9_ahs6T", thumbnail: "/reels/DYza9_ahs6T.jpg", title: "Another Smart Mirror Deployment", subtitle: "Try My Style · Official", badge: "Reel" },
  { id: "DgP0QjUx6fW", thumbnail: "/reels/DgP0QjUx6fW.jpg", title: "Fade Styles Try-On", subtitle: "Preview before the first cut", badge: "Reel" },
  { id: "DcyTXrMhy78", thumbnail: "/reels/DcyTXrMhy78.jpg", title: "Beard Styling Try-On", subtitle: "New feature launch", badge: "New Feature", featured: true },
  { id: "DaiBr4cTo1H", thumbnail: "/reels/DaiBr4cTo1H.jpg", title: "From Delhi to Mumbai", subtitle: "Luca Piattelli · Mumbai", badge: "Salon Partner", featured: true },
  { id: "DgkL6F5IY95", thumbnail: "/reels/DgkL6F5IY95.jpg", title: "Future of Hairstyling in Haridwar", subtitle: "Creator Collab · Rida Ragib", badge: "Creator Collab", featured: true },
  { id: "DgU9SzITTx7", thumbnail: "/reels/DgU9SzITTx7.jpg", title: "Best Beauty Salon in Adoor", subtitle: "Creator Collab · Gibin Ninan", badge: "Creator Collab", featured: true },
  { id: "DfX4cZexLM5", thumbnail: "/reels/DfX4cZexLM5.jpg", title: "AI Mirror Consultation", subtitle: "Tej's Beauty Café", badge: "International", featured: true },
  { id: "DfUnds8uNf2", thumbnail: "/reels/DfUnds8uNf2.jpg", title: "AI Mirror Lands in Madhya Pradesh", subtitle: "FAWN – The Freelance Salon", badge: "Store Launch", featured: true },
  { id: "DfSWC-co4WY", thumbnail: "/reels/DfSWC-co4WY.jpg", title: "AI Smart Mirror", subtitle: "KTEIS Hair · Greece", badge: "International", featured: true },
  { id: "DerJ5wlhSZS", thumbnail: "/reels/DerJ5wlhSZS.jpg", title: "First Time in Nashik", subtitle: "Rajul's Belleza", badge: "Store Launch", featured: true },
  { id: "DfDBsVVT9Nh", thumbnail: "/reels/DfDBsVVT9Nh.jpg", title: "Jabalpur's First AI Powered Salon", subtitle: "Creator Collab · FAWN Salon", badge: "Creator Collab", featured: true },
  { id: "DeMqtk3oMi9", thumbnail: "/reels/DeMqtk3oMi9.jpg", title: "The Future of Hair Consultations", subtitle: "Francis Beauty · Kuwait", badge: "International", featured: true },
  { id: "DdqhBhZTnQO", thumbnail: "/reels/DdqhBhZTnQO.jpg", title: "Hair Colour, but Make it Smart", subtitle: "Live Hair Colour Try-On", badge: "Reel" },
  { id: "DdrJs7QB5Lp", thumbnail: "/reels/DdrJs7QB5Lp.jpg", title: "AI Look Advisor Consultation", subtitle: "Luca Piattelli Salon", badge: "Salon Partner", featured: true },
  { id: "DdjKTX2sisX", thumbnail: "/reels/DdjKTX2sisX.jpg", title: "Best Salon in Kharagpur", subtitle: "Creator Collab · Puja Sen", badge: "Creator Collab", featured: true },
  { id: "DdIRbRduEUb", thumbnail: "/reels/DdIRbRduEUb.jpg", title: "AI Future — First Time in Tirunelveli", subtitle: "Live Hairstyle Try-On", badge: "Store Launch", featured: true },
];

function ReelCard({ reel, onPlay }: { reel: Reel; onPlay: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Play the muted preview only while the card is on screen.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`Play reel: ${reel.title}`}
      className={`group relative shrink-0 w-[220px] sm:w-[250px] aspect-[9/16] rounded-2xl overflow-hidden bg-neutral-900 text-left transition-transform duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00A5A5] ${
        reel.featured
          ? "ring-1 ring-[#00A5A5]/50 shadow-[0_0_30px_-6px_rgba(0,165,165,0.45)]"
          : "ring-1 ring-white/10"
      }`}
    >
      <video
        ref={videoRef}
        src={`/reels/preview/${reel.id}.mp4`}
        poster={reel.thumbnail}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* gradient for legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />

      {/* small play hint */}
      <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition-colors group-hover:bg-[#00A5A5]">
        <Play size={14} fill="currentColor" className="ml-0.5" />
      </span>

      {/* caption */}
      <div className="absolute bottom-0 inset-x-0 p-4">
        <p className="text-white font-semibold text-sm leading-snug">{reel.title}</p>
        <p className="text-[#7fd6d6] text-xs mt-1">{reel.subtitle}</p>
      </div>
    </button>
  );
}

function ReelModal({ reel, onClose }: { reel: Reel; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={reel.title}
    >
      <div className="relative w-full max-w-[400px]" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          <X size={20} />
        </button>
        <div className="overflow-hidden rounded-2xl bg-black">
          <video
            src={`/reels/${reel.id}.mp4`}
            poster={reel.thumbnail}
            autoPlay
            controls
            playsInline
            className="block w-full max-h-[80vh] aspect-[9/16] object-contain"
          />
        </div>
        <a
          href={`https://www.instagram.com/reel/${reel.id}/`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex items-center justify-center gap-2 text-sm text-white/80 hover:text-white"
        >
          <FaInstagram size={16} /> Open on Instagram
        </a>
      </div>
    </div>
  );
}

// Pixels per frame the row drifts; content moves left → right.
const AUTO_SCROLL_SPEED = 0.5;
// How long the row waits after a touch / arrow click before drifting again.
const RESUME_DELAY_MS = 2500;

export default function InstagramReelsSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Reel | null>(null);
  const hoverRef = useRef(false);
  const holdUntilRef = useRef(0);
  const activeRef = useRef(false);
  activeRef.current = active !== null;

  const hold = useCallback(() => {
    holdUntilRef.current = performance.now() + RESUME_DELAY_MS;
  }, []);

  // The reels are rendered twice so the row can loop without a visible jump.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let pos = el.scrollWidth / 2;
    el.scrollLeft = pos;
    let frame: number;

    const tick = (now: number) => {
      const half = el.scrollWidth / 2;
      // pick up any manual scroll (swipe, arrows)
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft;
      const paused = hoverRef.current || activeRef.current || now < holdUntilRef.current;
      if (!paused) pos -= AUTO_SCROLL_SPEED;
      if (pos <= 0) pos += half;
      else if (pos >= half * 2 - el.clientWidth) pos -= half;
      if (Math.abs(el.scrollLeft - pos) > 0.1) el.scrollLeft = pos;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    hold();
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div
      id="reels"
      className="relative w-full overflow-hidden bg-[#0b0d12] py-20 md:py-28 px-4 md:px-20 flex justify-center"
    >
      <section className="w-full md:max-w-[1400px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-[#00A5A5]">
            Official Instagram Reels · @try_my_style_
          </p>
          <h2 className="mt-4 text-4xl md:text-5xl font-semibold leading-tight text-white">
            Watch Live AI Demos <span className="text-[#00A5A5]">From Our Instagram</span>
          </h2>
          <p className="mt-5 text-gray-400 leading-relaxed">
            Real try-ons recorded live on our Smart Mirrors at partner salons. Follow us
            for daily showroom updates.
          </p>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm text-white transition-colors hover:border-[#00A5A5] hover:bg-[#00A5A5]/10"
          >
            <FaInstagram size={16} /> Follow @try_my_style_ on Instagram
          </a>
        </div>

        <div className="relative mt-14">
          <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="Previous reels"
              className="absolute left-2 top-1/2 z-10 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-white ring-1 ring-white/15 backdrop-blur hover:bg-black"
            >
              <ChevronLeft size={22} />
            </button>

          <div
            ref={trackRef}
            onMouseEnter={() => (hoverRef.current = true)}
            onMouseLeave={() => (hoverRef.current = false)}
            onTouchStart={hold}
            onTouchMove={hold}
            onWheel={hold}
            className="flex gap-5 overflow-x-auto py-4 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {[...reels, ...reels].map((reel, i) => (
              <ReelCard key={`${reel.id}-${i}`} reel={reel} onPlay={() => setActive(reel)} />
            ))}
          </div>

          <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="Next reels"
              className="absolute right-2 top-1/2 z-10 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-white ring-1 ring-white/15 backdrop-blur hover:bg-black"
            >
              <ChevronRight size={22} />
            </button>
        </div>
      </section>

      {active && <ReelModal reel={active} onClose={() => setActive(null)} />}
    </div>
  );
}
