import { resetWorld } from "@/lib/wiki";

export async function POST() {
  try {
    await resetWorld();
    return Response.json({ ok: true });
  } catch (error) {
    console.error(error);
    return Response.json({ error: error instanceof Error ? error.message : "Unknown reset error." }, { status: 500 });
  }
}
