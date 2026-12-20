import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

/**
 * Serves vendor-uploaded images from the local uploads volume (M3.6).
 * A Route Handler is used instead of public/ so files uploaded after the
 * production build are still served. Only a bare filename is accepted:
 * no directories, no traversal, known image extensions only.
 */
const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await params;
  const filename = segments.length === 1 ? segments[0] : "";
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";

  if (!/^[A-Za-z0-9._-]+$/.test(filename) || !(ext in TYPES)) {
    return NextResponse.json(
      { error: { code: "not_found", message: "Image not found" } },
      { status: 404 }
    );
  }

  const uploadRoot = path.join(
    /* turbopackIgnore: true */ process.cwd(),
    process.env.UPLOAD_DIR ?? "public/uploads"
  );

  try {
    const bytes = await readFile(path.join(uploadRoot, filename));
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": TYPES[ext],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      { error: { code: "not_found", message: "Image not found" } },
      { status: 404 }
    );
  }
}
