export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const text = size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-base";
  const box = size === "lg" ? "h-9 w-9" : size === "sm" ? "h-6 w-6" : "h-7 w-7";
  return (
    <div className="flex shrink-0 items-center gap-2.5 select-none">
      <div className={`${box} relative grid place-items-center rounded-[3px] border border-signal-600/70 bg-signal-700/20`}>
        <div className="h-[38%] w-[38%] rounded-full border-2 border-signal-500" />
        <div className="absolute right-[18%] bottom-[18%] h-[22%] w-[2px] rotate-[-45deg] bg-signal-500" />
      </div>
      <div className="leading-none">
        <div className={`${text} font-semibold tracking-[0.28em] text-ink-50`}>CASEFILE</div>
        {/* The subtitle is hidden on phones so the header keeps room for the account button. */}
        {size !== "sm" && <div className="mt-1 hidden text-[9px] tracking-[0.3em] text-ink-400 uppercase sm:block">Efterforskningssystem</div>}
      </div>
    </div>
  );
}
