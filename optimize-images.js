import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const TARGET_DIRS = ['assets'];

function getFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(getFiles(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

const allFiles = TARGET_DIRS.flatMap(getFiles);
const imageFiles = allFiles.filter(f => /\.(png|jpg|jpeg|webp)$/i.test(f));

console.log(`Found ${imageFiles.length} images to inspect.`);

let totalBefore = 0;
let totalAfter = 0;
let countOptimized = 0;

for (const filePath of imageFiles) {
  const statBefore = fs.statSync(filePath);
  const sizeBefore = statBefore.size;
  totalBefore += sizeBefore;

  const ext = path.extname(filePath).toLowerCase();
  const tmpPath = filePath + '.tmp' + ext;

  try {
    if (ext === '.jpg' || ext === '.jpeg') {
      // Resize to max 256x256, strip metadata, quality 82
      execSync(`convert "${filePath}" -resize "256x256>" -strip -quality 82 "${tmpPath}"`);
    } else if (ext === '.png') {
      // Station icons can be resized to max 256x256, stripped, png8 or 256 colors if transparent or standard png
      // We check if it's app icon or station icon
      execSync(`convert "${filePath}" -resize "256x256>" -strip -quality 85 "${tmpPath}"`);
    } else if (ext === '.webp') {
      execSync(`convert "${filePath}" -resize "256x256>" -strip -quality 82 "${tmpPath}"`);
    }

    if (fs.existsSync(tmpPath)) {
      const statAfter = fs.statSync(tmpPath);
      const sizeAfter = statAfter.size;
      // Only keep if the new file is smaller
      if (sizeAfter < sizeBefore) {
        fs.renameSync(tmpPath, filePath);
        totalAfter += sizeAfter;
        countOptimized++;
        const savedKb = ((sizeBefore - sizeAfter) / 1024).toFixed(1);
        console.log(`Optimized: ${filePath} (${(sizeBefore / 1024).toFixed(1)} KB -> ${(sizeAfter / 1024).toFixed(1)} KB, saved ${savedKb} KB)`);
      } else {
        fs.unlinkSync(tmpPath);
        totalAfter += sizeBefore;
      }
    } else {
      totalAfter += sizeBefore;
    }
  } catch (err) {
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    console.error(`Failed to optimize ${filePath}:`, err.message);
    totalAfter += sizeBefore;
  }
}

const savedMb = ((totalBefore - totalAfter) / (1024 * 1024)).toFixed(2);
const beforeMb = (totalBefore / (1024 * 1024)).toFixed(2);
const afterMb = (totalAfter / (1024 * 1024)).toFixed(2);
const percent = ((1 - totalAfter / totalBefore) * 100).toFixed(1);

console.log('\n========================================');
console.log(`Optimized images: ${countOptimized} of ${imageFiles.length}`);
console.log(`Total size before: ${beforeMb} MB`);
console.log(`Total size after:  ${afterMb} MB`);
console.log(`Saved: ${savedMb} MB (${percent}% reduction)`);
console.log('========================================');
