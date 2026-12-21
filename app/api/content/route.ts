import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

function isAdmin(request: NextRequest) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const cookie = request.cookies.get("portfolio-admin")?.value;
  if (!secret || !cookie) return false;
  try {
    const decoded = Buffer.from(cookie, "base64url").toString("utf8");
    const dot = decoded.lastIndexOf(".");
    if (dot < 0) return false;
    const expires = Number(decoded.slice(0, dot));
    const signature = decoded.slice(dot + 1);
    if (!Number.isFinite(expires) || expires < Date.now()) return false;
    const expected = createHmac("sha256", secret).update(String(expires)).digest("hex");
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const repo = process.env.GITHUB_REPOSITORY;
  const branch = process.env.GITHUB_BRANCH || "main";
  if (repo) {
    try {
      const response = await fetch(`https://raw.githubusercontent.com/${repo}/${branch}/app/content.json`, { cache: "no-store" });
      if (response.ok) return NextResponse.json(await response.json());
    } catch {}
  }
  const file = path.join(process.cwd(), "app", "content.json");
  const content = await fs.readFile(file, "utf8");
  return NextResponse.json(JSON.parse(content));
}

export async function PUT(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const repo = process.env.GITHUB_REPOSITORY;
  const branch = process.env.GITHUB_BRANCH || "main";
  const token = process.env.GITHUB_TOKEN;
  if (!repo || !token) return NextResponse.json({ error: "GitHub belum dikonfigurasi" }, { status: 503 });

  const content = await request.json();
  const api = `https://api.github.com/repos/${repo}/contents/app/content.json`;
  const current = await fetch(api, { headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "portfolio-admin" }, cache: "no-store" });
  if (!current.ok) return NextResponse.json({ error: "Tidak bisa membaca file GitHub" }, { status: 502 });
  const currentJson = await current.json();
  const encoded = Buffer.from(JSON.stringify(content, null, 2) + "\n").toString("base64");
  const commit = await fetch(api, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "portfolio-admin", "Content-Type": "application/json" },
    body: JSON.stringify({ message: "Update portfolio content", content: encoded, sha: currentJson.sha, branch })
  });
  if (!commit.ok) {
    const detail = await commit.text();
    return NextResponse.json({ error: "Gagal menyimpan ke GitHub", detail }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
