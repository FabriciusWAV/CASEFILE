/**
 * Generates the small responsive variants (<id>-sm.webp) for every image in the media manifest.
 * Run after adding photos:  npm run media:variants
 * Existing variants are kept unless --force is given.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import manifest from "../src/lib/media-manifest.json";

const root = path.join(__dirname, "..", "public", "media");
const force = process.argv.includes("--force");
const kinds: { dir: string; ids: string[]; width: number }[] = [
  { dir: "portraits", ids: manifest.portraits, width: 320 },
  { dir: "scenes", ids: manifest.scenes, width: 672 },
  { dir: "locations", ids: manifest.locations ?? [], width: 512 },
];

(async () => {
  let made = 0;
  const missing: string[] = [];
  for (const { dir, ids, width } of kinds) {
    for (const id of ids) {
      const src = path.join(root, dir, `${id}.webp`);
      const out = path.join(root, dir, `${id}-sm.webp`);
      if (!fs.existsSync(src)) {
        missing.push(`${dir}/${id}.webp`);
        continue;
      }
      if (!force && fs.existsSync(out)) continue;
      await sharp(src).resize({ width }).webp({ quality: 74 }).toFile(out);
      made++;
    }
  }
  console.log(`${made} varianter lavet.`);
  if (missing.length) {
    console.error(`Mangler i public/media: ${missing.join(", ")}`);
    process.exit(1);
  }
})();
