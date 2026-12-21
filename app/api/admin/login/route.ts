import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";

export async function POST(request: NextRequest) {
  const { password } = await request.json();
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof password !== "string") {
    return NextResponse.json({ error: "Admin belum dikonfigurasi" }, { status: 503 });
  }
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Password salah" }, { status: 401 });
  }

  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) return NextResponse.json({ error: "Session secret belum dikonfigurasi" }, { status: 503 });
  const expires = Date.now() + 12 * 60 * 60 * 1000;
  const payload = Buffer.from(`${expires}.${createHmac("sha256", secret).update(String(expires)).digest("hex")}`).toString("base64url");
  const response = NextResponse.json({ ok: true });
  response.cookies.set("portfolio-admin", payload, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", expires: new Date(expires), path: "/" });
  return response;
}

export async function GET(request: NextRequest) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const cookie = request.cookies.get("portfolio-admin")?.value;
  if (!secret || !cookie) return NextResponse.json({ authenticated: false });
  try {
    const decoded = Buffer.from(cookie, "base64url").toString("utf8");
    const dot = decoded.lastIndexOf(".");
    if (dot < 0) return NextResponse.json({ authenticated: false });
    const expires = Number(decoded.slice(0, dot));
    const signature = decoded.slice(dot + 1);
    const expected = createHmac("sha256", secret).update(String(expires)).digest("hex");
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    return NextResponse.json({ authenticated: expires >= Date.now() && a.length === b.length && timingSafeEqual(a, b) });
  } catch {
    return NextResponse.json({ authenticated: false });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete("portfolio-admin");
  return response;
}
