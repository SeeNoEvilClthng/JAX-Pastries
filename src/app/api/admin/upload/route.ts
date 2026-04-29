import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { isAdminSession } from "@/lib/auth";

const uploadDirectory = path.join(process.cwd(), "public/uploads");
const maxFileSizeBytes = 8 * 1024 * 1024;

async function assertAdmin() {
  const cookieStore = await cookies();
  const loggedIn = isAdminSession(cookieStore.get("jax_admin_session")?.value);

  if (!loggedIn) {
    throw new Error("Unauthorized");
  }
}

function sanitizeBaseName(input: string) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 48) || "product";
}

function extensionForFile(file: File) {
  const fromName = path.extname(file.name).toLowerCase();

  if (fromName) {
    return fromName;
  }

  if (file.type === "image/png") {
    return ".png";
  }

  if (file.type === "image/webp") {
    return ".webp";
  }

  if (file.type === "image/gif") {
    return ".gif";
  }

  return ".jpg";
}

export async function POST(request: Request) {
  try {
    await assertAdmin();
    const formData = await request.formData();
    const files = formData.getAll("images").filter((entry): entry is File => entry instanceof File);

    if (!files.length) {
      return NextResponse.json({ error: "Choose at least one image to upload." }, { status: 400 });
    }

    await mkdir(uploadDirectory, { recursive: true });

    const uploadedUrls: string[] = [];

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        throw new Error("Only image uploads are allowed.");
      }

      if (file.size > maxFileSizeBytes) {
        throw new Error("Each image must be 8MB or smaller.");
      }

      const bytes = Buffer.from(await file.arrayBuffer());
      const baseName = sanitizeBaseName(file.name.replace(path.extname(file.name), ""));
      const filename = `${Date.now()}-${randomUUID()}-${baseName}${extensionForFile(file)}`;
      const targetPath = path.join(uploadDirectory, filename);

      await writeFile(targetPath, bytes);
      uploadedUrls.push(`/uploads/${filename}`);
    }

    return NextResponse.json({ urls: uploadedUrls });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to upload images." },
      { status: error instanceof Error && error.message === "Unauthorized" ? 401 : 400 }
    );
  }
}
