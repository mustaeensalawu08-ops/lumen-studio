// Brand mark: a softly glowing deep burgundy orb.
export function LumenMark({ size = 28 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <span className="absolute inset-0 rounded-full bg-[#7a1730]/45 blur-[6px]" />
      <span className="relative h-full w-full rounded-full bg-[radial-gradient(circle_at_35%_30%,#e6a3b0_0%,#8e1f38_45%,#45091a_100%)] shadow-[inset_0_-2px_4px_rgba(0,0,0,0.3)]" />
    </span>
  )
}
