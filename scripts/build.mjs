import { build, context } from 'esbuild';
import { mkdir, copyFile } from 'node:fs/promises';

await mkdir('dist', { recursive: true });
for (const file of ['manifest.json', 'index.html']) {
  await copyFile(`public/${file}`, `dist/${file}`);
}
const configs = [
  { entryPoints: ['src/popup.tsx'], outfile: 'dist/popup.js' },
  { entryPoints: ['src/content.ts'], outfile: 'dist/content.js' },
].map(config => ({ ...config, bundle: true, format: 'iife', target: ['safari15', 'chrome109'],
  define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'none' }));
if (process.argv.includes('--serve')) {
  const contexts = await Promise.all(configs.map(config => context(config)));
  await Promise.all(contexts.map(ctx => ctx.watch()));
  const server = await contexts[0].serve({ servedir: 'dist', host: '127.0.0.1', port: 5173 });
  console.log(`Settings preview: http://${server.hosts[0]}:${server.port} (Instagram controls require the installed extension)`);
} else {
  await Promise.all(configs.map(config => build({ ...config, minify: true })));
  console.log('Extension built in dist/');
}
