import { getWines } from "@/lib/content-server";
import { buildLlmsTxt } from "@/lib/llms";

export const revalidate = 300;

export async function GET() {
  return new Response(buildLlmsTxt(await getWines()), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
