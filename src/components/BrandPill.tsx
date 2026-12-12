import { BRAND_META, type BrandId } from "@/types/command-os";

const PILL_STYLES: Record<BrandId, string> = {
  synthex: "bg-[#FFF3EB] text-[#C2410C] border-[#FDBA74]/60",
  codesstellar: "bg-[#ECFDF5] text-[#047857] border-[#6EE7B7]/60",
  pratapai: "bg-[#EFF8FF] text-[#0369A1] border-[#7DD3FC]/60",
};

export function BrandPill({
  brand,
  compact = false,
}: {
  brand: BrandId;
  compact?: boolean;
}) {
  const meta = BRAND_META[brand];
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-[11px] font-semibold rounded-full ${PILL_STYLES[brand]}`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.accentHex }}
      />
      {compact ? meta.shortName : meta.name}
    </span>
  );
}
