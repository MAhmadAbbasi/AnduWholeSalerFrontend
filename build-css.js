#!/usr/bin/env node
// Bundles the template's stylesheets into one minified file, so the browser makes a
// single CSS request. Runs automatically before `npm start` (every rule kept) and
// before `npm run build` (`--purge`: rules no page uses are dropped).
const fs = require('fs');
const path = require('path');
const CleanCSS = require('clean-css');
const { PurgeCSS } = require('purgecss');

const cssDir = path.join(__dirname, 'public/assets/css');
const files = [
  'fonts.css',
  'vendors/normalize.css',
  'vendors/bootstrap.min.css',
  'vendors/uicons-regular-straight.css',
  'main.css',
];

const source = files
  .map((file) => fs.readFileSync(path.join(cssDir, file), 'utf8'))
  .join('\n')
  .replace(/@charset[^;]+;/g, '')
  // main.css re-imports the vendor files above plus a remote font.
  .replace(/@import[^;]+;/g, '')
  .replace(/\/\*# sourceMappingURL=.*?\*\//g, '')
  // vendors/*.css point at ../../fonts; from this folder that is ../fonts.
  .replace(/\.\.\/\.\.\/fonts\//g, '../fonts/')
  // Icons: keep the space blank rather than flash a fallback glyph.
  .replace(/@font-face{font-family:uicons/g, '@font-face{font-display:block;font-family:uicons');

const purge = async (css) => {
  const root = __dirname.replace(/\\/g, '/');
  const [result] = await new PurgeCSS().purge({
    content: [`${root}/src/**/*.js`, `${root}/public/index.html`, `${root}/public/assets/js/vendor/bootstrap.bundle.min.js`],
    css: [{ raw: css }],
    safelist: { greedy: [/modal/, /collaps/, /^show$/, /^fade$/] },
  });
  return result.css;
};

const run = async () => {
  const css = process.argv.includes('--purge') ? await purge(source) : source;
  const output = new CleanCSS({ level: 1, inline: false, rebase: false }).minify(css);
  if (output.errors.length) throw new Error(output.errors.join('\n'));
  fs.writeFileSync(path.join(cssDir, 'site.min.css'), output.styles);
  console.log(`site.min.css: ${(output.styles.length / 1024).toFixed(0)} KB`);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
