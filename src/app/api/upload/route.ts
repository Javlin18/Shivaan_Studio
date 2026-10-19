import { NextRequest, NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";
import crypto from "node:crypto";

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || "23f869b8a59cfefb05c2a4e266e20fdb";
const accessKeyId = process.env.R2_ACCESS_KEY_ID || "1243e177fad36337fee7ff8f0710e9c5";
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || "9309943db21e0ea0c27cfdb86a57703905998f019a7acf7553567afb21a3d463";
const bucketName = process.env.R2_BUCKET_NAME || "shivaan-images-bucket";
const publicBaseUrl = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "https://pub-5824410bb8114005a0a1501a7b1ec22f.r2.dev").replace(/\/+$/, "");

const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Auto-rotate based on EXIF orientation and compress with sharp to WebP
    const webpBuffer = await sharp(buffer)
      .rotate()
      .resize({ width: 2000, withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();

    const uuid = crypto.randomUUID();
    const key = `products/v2/${uuid}.webp`;

    await s3.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: webpBuffer,
        ContentType: "image/webp",
        CacheControl: "public, max-age=31536000, immutable",
      })
    );

    const publicUrl = `${publicBaseUrl}/${key}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      key,
      size: webpBuffer.byteLength,
    });
  } catch (err: any) {
    console.error("R2 Upload error:", err);
    return NextResponse.json({ error: err.message || "Failed to upload image" }, { status: 500 });
  }
}
