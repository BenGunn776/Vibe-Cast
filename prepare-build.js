import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function syncWww() {
  try {
    const wwwDir = path.join(__dirname, 'www');
    if (!fs.existsSync(wwwDir)) {
      fs.mkdirSync(wwwDir, { recursive: true });
    }

    const filesToCopy = ['index.html', 'style.css', 'script.js', 'cordova.js'];
    for (const file of filesToCopy) {
      const src = path.join(__dirname, file);
      const dest = path.join(wwwDir, file);
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, dest);
      }
    }

    // Copy assets folder to www/assets
    const assetsSrc = path.join(__dirname, 'assets');
    const assetsDest = path.join(wwwDir, 'assets');
    if (fs.existsSync(assetsSrc)) {
      fs.rmSync(assetsDest, { recursive: true, force: true });
      fs.cpSync(assetsSrc, assetsDest, { recursive: true, force: true });
    }

    // Ensure resources folder and valid high-resolution VoltBuilder assets exist
    const resDir = path.join(__dirname, 'resources');
    const androidResDir = path.join(resDir, 'android');
    if (!fs.existsSync(androidResDir)) {
      fs.mkdirSync(androidResDir, { recursive: true });
    }

    const iconPath = path.join(resDir, 'icon.png');
    const splashPath = path.join(resDir, 'splashTemplate.png');
    const iconSrc = path.join(__dirname, 'assets/icons/icon.png');

    // Only regenerate if resources are missing or too small for VoltBuilder / cordova-res (must be >= 1024x1024)
    let needsGen = !fs.existsSync(iconPath) || !fs.existsSync(splashPath);
    if (!needsGen && fs.existsSync(iconPath)) {
      try {
        const out = execSync(`identify -format "%w" "${iconPath}"`, { encoding: 'utf8' }).trim();
        if (parseInt(out, 10) < 1024) needsGen = true;
      } catch (e) {
        needsGen = true;
      }
    }

    if (needsGen && fs.existsSync(iconSrc)) {
      try {
        // 1024x1024 square icon
        execSync(`convert "${iconSrc}" -filter Lanczos -resize 1024x1024 -gravity center -background "#070a13" -extent 1024x1024 -depth 8 "${iconPath}"`);
        fs.copyFileSync(iconPath, path.join(resDir, 'iconTemplate.png'));

        // Adaptive icon foreground and background
        execSync(`convert "${iconSrc}" -filter Lanczos -resize 288x288 -gravity center -background none -extent 432x432 -depth 8 "${path.join(androidResDir, 'icon-foreground.png')}"`);
        execSync(`convert -size 432x432 xc:"#070a13" -depth 8 "${path.join(androidResDir, 'icon-background.png')}"`);

        // 2732x2732 transparent splash (no static icon before animated HTML splash screen)
        execSync(`convert -size 2732x2732 xc:none -depth 8 png32:"${splashPath}"`);
        fs.copyFileSync(splashPath, path.join(resDir, 'splash.png'));
        console.log('Generated valid 1024x1024 icon and transparent 2732x2732 splash for VoltBuilder.');
      } catch (genErr) {
        console.warn('Resource generation warning:', genErr.message);
      }
    }

    // Ensure splashPath is always transparent so no static icon appears on Android app start
    if (fs.existsSync(splashPath)) {
      try {
        const stats = fs.statSync(splashPath);
        if (stats.size > 100000) {
          execSync(`convert -size 2732x2732 xc:none -depth 8 png32:"${splashPath}"`);
          fs.copyFileSync(splashPath, path.join(resDir, 'splash.png'));
        }
      } catch (e) {}
    }

    console.log('VoltBuilder www/ and resources/ synchronized successfully.');
  } catch (e) {
    console.warn('Sync notice (non-fatal):', e.message);
  }
}

export function createVoltBuilderZip() {
  try {
    execSync(`python3 -c "
import zipfile, os
with zipfile.ZipFile('voltbuilder-package.zip', 'w', zipfile.ZIP_DEFLATED) as zf:
    for f in ['config.xml', 'voltbuilder.json']:
        if os.path.exists(f):
            zf.write(f)
    for folder in ['www', 'resources']:
        if os.path.exists(folder):
            for root, dirs, files in os.walk(folder):
                for file in files:
                    if not file.startswith('.'):
                        filepath = os.path.join(root, file)
                        zf.write(filepath)
print('Package voltbuilder-package.zip generated successfully.')
"`, { cwd: __dirname, stdio: 'inherit' });
  } catch (e) {
    console.error('Failed to create voltbuilder-package.zip:', e.message);
  }
}

// Run if called directly
const isDirectExecution = process.argv[1] && (
  process.argv[1].endsWith('prepare-build.js') ||
  process.argv[1].includes('prepare-build')
);

if (isDirectExecution) {
  syncWww();
  if (process.argv.includes('--zip')) {
    createVoltBuilderZip();
  }
}

