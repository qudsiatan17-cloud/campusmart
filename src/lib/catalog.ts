/** Pure catalogue helpers shared by Server Components, Route Handlers and tests. */

export type CursorData = {
  id: string;
  price?: number;
  createdAt?: string;
};

/** Opaque keyset cursor: the sort key of the last row of a page. */
export function encodeCursor(data: CursorData): string {
  return Buffer.from(JSON.stringify(data)).toString("base64url");
}

export function decodeCursor(cursor?: string | null): CursorData | null {
  if (!cursor) return null;
  try {
    const decoded: unknown = JSON.parse(
      Buffer.from(cursor, "base64url").toString("utf8")
    );
    if (
      typeof decoded !== "object" ||
      decoded === null ||
      !("id" in decoded) ||
      typeof decoded.id !== "string" ||
      decoded.id.length === 0 ||
      decoded.id.length > 128
    ) {
      return null;
    }
    return decoded as CursorData;
  } catch {
    return null;
  }
}

export function stockText(n: number): string {
  return n === 0 ? "Sold out" : n <= 3 ? "Only " + n + " left" : "In stock";
}
