// src/ -> tek dosyalık index.html (harici istek yok)
import { build } from 'esbuild'; import fs from 'node:fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2021', write: false, legalComments: 'none' });
const f = n => fs.readFileSync(`node_modules/@fontsource-variable/baloo-2/files/baloo-2-${n}-wght-normal.woff2`).toString('base64');
const face = (n, u) => `@font-face{font-family:'Baloo 2 Variable';font-weight:400 800;src:url(data:font/woff2;base64,${f(n)}) format('woff2');unicode-range:${u}}`;
const css = face('latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122') + face('latin-ext', 'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1EFF,U+20A0-20AB') + fs.readFileSync('src/style.css', 'utf8');
const out = fs.readFileSync('src/index.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'));
fs.writeFileSync('index.html', out); console.log('index.html', (out.length / 1024).toFixed(0) + ' KB');
