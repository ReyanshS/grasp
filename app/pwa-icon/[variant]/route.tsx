import { brandIcon } from "@/lib/brand-icon";

// Manifest icons, rendered once at build time.
const VARIANTS = {
  "192": { size: 192, shape: "rounded", glyphScale: 0.56 },
  "512": { size: 512, shape: "rounded", glyphScale: 0.56 },
  "maskable-512": { size: 512, shape: "full-bleed", glyphScale: 0.44 },
} as const;

type Variant = keyof typeof VARIANTS;

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): { variant: Variant }[] {
  return (Object.keys(VARIANTS) as Variant[]).map((variant) => ({ variant }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  if (!(variant in VARIANTS)) {
    return new Response("Not found", { status: 404 });
  }
  return brandIcon(VARIANTS[variant as Variant]);
}
