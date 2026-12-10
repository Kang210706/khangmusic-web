export function KhangLogo({ size = 34 }: { size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-[24%] bg-white shadow-[0_3px_12px_rgba(0,0,0,0.35)]"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full"
        fill="none"
      >
        {/* 3 crisp equalizer bars matching mobile/desktop KhangLogo */}
        <rect x="28.3" y="46" width="8.8" height="28" rx="4.4" fill="#09090B" />
        <rect x="45.6" y="26" width="8.8" height="48" rx="4.4" fill="#09090B" />
        <rect x="62.9" y="38" width="8.8" height="36" rx="4.4" fill="#09090B" />
      </svg>
    </span>
  );
}

export function KhangBrandWordmark() {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <KhangLogo size={32} />
      <div className="flex items-baseline gap-1.5 leading-none">
        <span className="text-[19px] font-extrabold tracking-tight text-[#F4F4F5]">
          Khang
        </span>
        <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A1A1AA]">
          MUSIC
        </span>
      </div>
    </div>
  );
}
