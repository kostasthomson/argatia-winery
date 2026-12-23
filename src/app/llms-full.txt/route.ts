import { getVineyards, getWines } from "@/lib/content-server";
import { buildLlmsFullTxt } from "@/lib/llms";

export const revalidate = 300;

export async function GET() {
  return new Response(buildLlmsFullTxt(await getWines(), await getVineyards()), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
