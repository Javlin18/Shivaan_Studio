import { NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import crypto from 'crypto';
import fs from 'fs';

export async function POST(request: Request) {
  try {
    const data = await request.formData();
    const file: File | null = data.get('file') as unknown as File;

    if (!file) {
      return NextResponse.json({ error: "Missing file payload in request." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure uploads directory exists
    const uploadDir = join(process.cwd(), 'public/uploads');
    if (!fs.existsSync(uploadDir)) {
       fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Hash filename to prevent path collision
    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    const hashId = crypto.randomBytes(4).toString('hex');
    const finalName = `${hashId}_${safeName}`;
    
    const path = join(uploadDir, finalName);
    await writeFile(path, buffer);
    
    // Return standard root-relative public URL
    return NextResponse.json({ url: `/uploads/${finalName}` });

  } catch(e) {
    console.error("Binary File Stream Error:", e);
    return NextResponse.json({ error: "Failed to persist binary stream to filesystem." }, { status: 500 });
  }
}
