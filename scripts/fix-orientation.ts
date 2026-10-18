import { loadEnvConfig } from "@next/env";
import { S3Client, ListObjectsV2Command, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";

loadEnvConfig(process.cwd());

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || "23f869b8a59cfefb05c2a4e266e20fdb";
const accessKeyId = process.env.R2_ACCESS_KEY_ID || "1243e177fad36337fee7ff8f0710e9c5";
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || "9309943db21e0ea0c27cfdb86a57703905998f019a7acf7553567afb21a3d463";
const bucketName = process.env.R2_BUCKET_NAME || "shivaan-images-bucket";

const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

async function streamToBuffer(stream: any): Promise<Buffer> {
  const chunks: any[] = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function main() {
  console.log("🔍 Scanning Cloudflare R2 bucket for sideways images...");
  const listRes = await s3.send(
    new ListObjectsV2Command({
      Bucket: bucketName,
      Prefix: "products/",
    })
  );

  const objects = listRes.Contents || [];
  console.log(`Found ${objects.length} product image(s) to inspect.\n`);

  let rotatedCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < objects.length; i++) {
    const key = objects[i].Key!;
    
    try {
      const getRes = await s3.send(
        new GetObjectCommand({
          Bucket: bucketName,
          Key: key,
        })
      );

      const buf = await streamToBuffer(getRes.Body);
      const meta = await sharp(buf).metadata();

      // Sideways DSLR product photos are 1800x1200 (3:2 landscape)
      if (meta.width === 1800 && meta.height === 1200) {
        process.stdout.write(`[${i + 1}/${objects.length}] Rotating ${key}... `);
        
        const rotatedBuf = await sharp(buf)
          .rotate(270)
          .webp({ quality: 85 })
          .toBuffer();

        await s3.send(
          new PutObjectCommand({
            Bucket: bucketName,
            Key: key,
            Body: rotatedBuf,
            ContentType: "image/webp",
            CacheControl: "public, max-age=31536000, immutable",
          })
        );

        rotatedCount++;
        console.log(`✅ Fixed (now 1200x1800 upright)`);
      } else {
        skippedCount++;
        console.log(`[${i + 1}/${objects.length}] Skipping ${key} (${meta.width}x${meta.height})`);
      }
    } catch (err: any) {
      console.error(`❌ Error on ${key}:`, err.message);
    }
  }

  console.log(`\n🎉 Rotation complete!`);
  console.log(`Rotated to upright: ${rotatedCount}`);
  console.log(`Skipped (already correct or banner): ${skippedCount}`);
}

main().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
