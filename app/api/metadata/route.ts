import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9-_]/g, "");
}

function metadataPath(id: string): string {
  return path.join(process.cwd(), "data", "metadata", `${id}.json`);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: unknown;
      name?: unknown;
      symbol?: unknown;
      description?: unknown;
      image?: unknown;
      extra?: unknown;
    };
    const id = sanitizeId(typeof body.id === "string" ? body.id : "");
    if (!id) {
      return Response.json({ ok: false, error: "A valid id is required (letters, numbers, hyphens and underscores only)." }, { status: 400 });
    }
    const fields: Record<string, unknown> = {
      name: body.name,
      symbol: body.symbol,
      description: body.description,
      image: body.image,
    };
    for (const [key, value] of Object.entries(fields)) {
      if (typeof value !== "string" || value.trim() === "") {
        return Response.json({ ok: false, error: `Field "${key}" must be a non-empty string.` }, { status: 400 });
      }
    }
    const record = {
      id,
      name: body.name as string,
      symbol: body.symbol as string,
      description: body.description as string,
      image: body.image as string,
      ...(body.extra !== undefined ? { extra: body.extra } : {}),
    };
    const dir = path.join(process.cwd(), "data", "metadata");
    await mkdir(dir, { recursive: true });
    await writeFile(metadataPath(id), JSON.stringify(record, null, 2), "utf-8");
    return Response.json({ ok: true, uri: `/api/metadata?id=${id}` });
  } catch {
    return Response.json({ ok: false, error: "Could not save metadata. Send valid JSON." }, { status: 400 });
  }
}

export async function GET(request: Request) {
  const idParam = new URL(request.url).searchParams.get("id") ?? "";
  const id = sanitizeId(idParam);
  if (!id || id !== idParam) {
    return Response.json({ ok: false, error: "A valid id is required (letters, numbers, hyphens and underscores only)." }, { status: 400 });
  }
  try {
    const raw = await readFile(metadataPath(id), "utf-8");
    return new Response(raw, { status: 200, headers: { "content-type": "application/json" } });
  } catch {
    return Response.json({ ok: false, error: "Metadata not found." }, { status: 404 });
  }
}
