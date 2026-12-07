import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ALLOWED_MIME = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const MAX_SIZE = 5 * 1024 * 1024;

function magicOk(bytes: Uint8Array, mime: string): boolean {
  if (mime === "image/png") {
    return bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  }
  if (mime === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mime === "image/gif") {
    return (
      bytes.length >= 4 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38
    );
  }
  if (mime === "image/webp") {
    // RIFF....WEBP
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
    );
  }
  return false;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return Response.json({ ok: false, error: "No file uploaded. Send a file in the \"file\" field." }, { status: 400 });
    }
    if (!ALLOWED_MIME.has(file.type)) {
      return Response.json(
        { ok: false, error: "Unsupported file type. Only PNG, JPEG, WebP and GIF images are allowed (SVG is rejected)." },
        { status: 400 }
      );
    }
    if (file.size > MAX_SIZE) {
      return Response.json({ ok: false, error: "File is too large. Maximum size is 5 MB." }, { status: 413 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!magicOk(new Uint8Array(buffer), file.type)) {
      return Response.json({ ok: false, error: "File contents do not match the declared image type." }, { status: 400 });
    }
    const sanitized = (file.name || "upload").replace(/[^a-zA-Z0-9._-]/g, "_").replace(/^\.+/, "") || "upload";
    const fileName = `${randomUUID()}-${sanitized}`;
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, fileName), buffer);
    return Response.json({
      ok: true,
      path: `public/uploads/${fileName}`,
      url: `/uploads/${fileName}`,
      size: file.size,
      mime: file.type,
    });
  } catch {
    return Response.json({ ok: false, error: "Upload failed. Please try again." }, { status: 500 });
  }
}

export async function GET() {
  return Response.json({
    ok: true,
    mode: "local-demo",
    note: "Local DEMO storage only. Uploads are saved to the project's public/uploads folder on this machine and are not published anywhere.",
  });
}
