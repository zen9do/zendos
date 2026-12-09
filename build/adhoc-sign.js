// macOS: ad-hoc sign the final (universal) app so Apple-silicon Macs don't report it as "damaged".
// Per-arch temp builds must stay unsigned, or the universal merge fails.
// (Not a paid Apple certificate — first launch still needs "Open Anyway" once.)
const { execSync } = require('child_process');
const path = require('path');
const { Arch } = require('builder-util');

exports.default = async function (context) {
  if (context.electronPlatformName !== 'darwin') return;
  if (context.arch !== Arch.universal) return;
  const app = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`);
  execSync(`codesign --force --deep --sign - "${app}"`, { stdio: 'inherit' });
};
