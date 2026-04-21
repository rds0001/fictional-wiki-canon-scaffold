import { bootstrapWorld, getWorld } from "@/lib/wiki";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { prompt?: string };
    const prompt = body.prompt?.trim();

    if (!prompt) {
      return Response.json({ error: "No world seed prompt was provided." }, { status: 400 });
    }

    const existing = getWorld();
    if (existing) {
      return Response.json({ homeSlug: existing.homeSlug, reused: true });
    }

    const world = await bootstrapWorld(prompt);
    if (!world) {
      throw new Error("The world could not be initialized.");
    }

    return Response.json({ homeSlug: world.homeSlug });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Unknown initialization error." },
      { status: 500 }
    );
  }
}
