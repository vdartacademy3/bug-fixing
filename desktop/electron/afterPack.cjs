const fs = require('fs');
const path = require('path');

/**
 * Electron-builder afterPack hook:
 * Prunes Dawn/WebGPU HLSL-to-DXIL compiler (dxcompiler.dll, ~24.58 MB) unused by
 * Three.js WebGL2 / ANGLE (d3dcompiler_47.dll + vk_swiftshader.dll remain intact),
 * reducing the Windows NSIS installer size cleanly without affecting 3D rendering.
 */
exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return;
  const appOutDir = context.appOutDir;
  const removable = ['dxcompiler.dll'];
  for (const rel of removable) {
    const full = path.join(appOutDir, rel);
    if (fs.existsSync(full)) {
      const sizeMb = (fs.statSync(full).size / (1024 * 1024)).toFixed(2);
      fs.unlinkSync(full);
      console.log(`  • afterPack pruned unused ${rel} (${sizeMb} MB)`);
    }
  }
};
