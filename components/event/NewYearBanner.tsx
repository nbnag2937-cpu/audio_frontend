"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

// 00:00 ngay 1/1/2027 theo gio Viet Nam (UTC+7)
const NEW_YEAR_MS = Date.parse("2027-01-01T00:00:00+07:00");

const SPARKLES = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 4 + ((i * 5) % 7),
  delay: ((i * 0.7) % 6).toFixed(1),
  duration: (5 + ((i * 3) % 5)).toFixed(1),
  gold: i % 3 !== 0,
}));

const CHANNELS = [
  { name: "Rắn Audio", src: "/channels/ran-audio.jpg" },
  { name: "Hài đỏ Audio", src: "/channels/hai-do-audio.jpg" },
];

function ChannelLogo({
  name,
  src,
  className = "",
}: {
  name: string;
  src: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <div className="rounded-full bg-linear-to-br from-[#FFE9A8] via-[#FFC93C] to-[#E59A1F] p-1 shadow-[0_0_24px_rgba(255,215,106,0.55)]">
        <div className="rounded-full bg-white p-0.5">
          <Image
            src={src}
            alt={`Logo kênh ${name}`}
            width={112}
            height={112}
            className="h-20 w-20 rounded-full object-cover sm:h-24 sm:w-24 lg:h-28 lg:w-28"
          />
        </div>
      </div>
      <span className="rounded-full border border-[#FFD76A]/50 bg-black/15 px-3 py-0.5 text-xs font-semibold text-[#FFE9A8]">
        {name}
      </span>
    </div>
  );
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export default function NewYearBanner() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const remaining = now === null ? null : NEW_YEAR_MS - now;
  const arrived = remaining !== null && remaining <= 0;

  const units =
    remaining !== null && remaining > 0
      ? [
          { label: "Ngày", value: Math.floor(remaining / 86400000) },
          { label: "Giờ", value: Math.floor(remaining / 3600000) % 24 },
          { label: "Phút", value: Math.floor(remaining / 60000) % 60 },
          { label: "Giây", value: Math.floor(remaining / 1000) % 60 },
        ]
      : null;

  return (
    <div className="bg-[#FFF3F7] px-4 pb-2 sm:px-6 md:px-8 lg:px-20 xl:px-60">
      <style>{`
        @keyframes ny-rise {
          0% { transform: translateY(20px) scale(.6); opacity: 0; }
          15% { opacity: 1; }
          100% { transform: translateY(-190px) scale(1.15); opacity: 0; }
        }
        @keyframes ny-shine {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @media (prefers-reduced-motion: reduce) {
          .ny-sparkle, .ny-year { animation: none !important; }
        }
      `}</style>

      <section className="relative overflow-hidden rounded-2xl border border-[#F4C26B]/60 bg-linear-to-br from-[#7A1140] via-[#B0245C] to-[#D6336C] px-5 py-7 text-center text-white shadow-lg sm:px-8 sm:py-9">
        {SPARKLES.map((s, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="ny-sparkle pointer-events-none absolute bottom-0 rounded-full"
            style={{
              left: `${s.left}%`,
              width: s.size,
              height: s.size,
              background: s.gold ? "#FFD76A" : "#FFFFFF",
              boxShadow: `0 0 ${s.size * 2}px ${s.gold ? "#FFD76A" : "#fff"}`,
              animation: `ny-rise ${s.duration}s ease-out ${s.delay}s infinite`,
            }}
          />
        ))}

        <div className="relative flex items-center justify-between gap-4 lg:gap-8">
          <ChannelLogo {...CHANNELS[0]} className="hidden sm:flex" />
          <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#FFD76A] sm:text-sm">
            ✦ {arrived ? "Chúc mừng năm mới" : "Đón chào năm mới"} ✦
          </p>

          <h2
            className="ny-year mt-1 bg-linear-to-r from-[#FFE9A8] via-[#FFC93C] to-[#FFE9A8] bg-clip-text text-6xl font-black tracking-tight text-transparent sm:text-7xl"
            style={{
              backgroundSize: "200% 100%",
              animation: "ny-shine 4s ease-in-out infinite",
            }}
          >
            2027
          </h2>

          {arrived ? (
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/90 sm:text-base">
              Chúc bạn một năm mới an khang, nhiều niềm vui và những câu chuyện
              hay để nghe mỗi đêm. Audio không quảng cáo luôn đồng hành cùng bạn.
            </p>
          ) : (
            <>
              <p className="mx-auto mt-2 max-w-xl text-sm text-white/90 sm:text-base">
                Còn bao lâu nữa là sang năm mới? Cùng nghe truyện đón giao thừa.
              </p>
              <div className="mt-4 flex justify-center gap-2 sm:gap-3">
                {(units ?? [
                  { label: "Ngày", value: 0 },
                  { label: "Giờ", value: 0 },
                  { label: "Phút", value: 0 },
                  { label: "Giây", value: 0 },
                ]).map((u) => (
                  <div
                    key={u.label}
                    className="w-16 rounded-xl border border-white/25 bg-white/12 py-2 backdrop-blur-sm sm:w-20"
                  >
                    <div
                      className="text-2xl font-bold tabular-nums sm:text-3xl"
                      suppressHydrationWarning
                    >
                      {units ? pad(u.value) : "--"}
                    </div>
                    <div className="text-[11px] uppercase tracking-wider text-white/70">
                      {u.label}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="mt-5 flex justify-center gap-6 sm:hidden">
            {CHANNELS.map((c) => (
              <ChannelLogo key={c.name} {...c} />
            ))}
          </div>
          </div>
          <ChannelLogo {...CHANNELS[1]} className="hidden sm:flex" />
        </div>
      </section>
    </div>
  );
}
