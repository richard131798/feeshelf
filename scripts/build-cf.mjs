import path from 'node:path';
import fs from 'node:fs/promises';
import { build } from 'esbuild';

const root = process.cwd();
const outRoot = path.join(root, '.cloudflare', 'output', 'v1');
const workerDir = path.join(outRoot, 'workers', 'default');
const bundleDir = path.join(workerDir, 'bundle');
const assetsDir = path.join(workerDir, 'assets');

await fs.rm(outRoot, { recursive: true, force: true });
await fs.mkdir(bundleDir, { recursive: true });

await build({
  entryPoints: [path.join(root, 'src', 'worker.ts')],
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  outfile: path.join(bundleDir, 'index.js'),
  minify: true,
});

await fs.cp(path.join(root, 'dist'), assetsDir, { recursive: true, dereference: true });

await fs.writeFile(
  path.join(outRoot, 'config.json'),
  JSON.stringify(
    {
      settings: { accountId: 'YOUR_CLOUDFLARE_ACCOUNT_ID' },
      buildContext: { isPreview: false },
    },
    null,
    2
  )
);

await fs.writeFile(
  path.join(workerDir, 'worker.config.json'),
  JSON.stringify(
    {
      name: 'feeshelf',
      compatibilityDate: '2026-11-30',
      domains: ['feeshelf.com', 'www.feeshelf.com'],
      manifest: {
        type: 'complete',
        mainModule: 'index.js',
        modules: { 'index.js': { type: 'esm' } },
      },
      assets: {
        runWorkerFirst: true,
        notFoundHandling: '404-page',
      },
      env: {
        ASSETS: { type: 'assets' },
        DB: {
          type: 'd1',
          id: '2b8c3509-df64-4bde-82a4-97e65ed7a89e',
          name: 'feeshelf-db',
        },
        ADMIN_PASSWORD: { type: 'secret' },
        SESSION_SECRET: { type: 'secret' },
        RESEND_API_KEY: { type: 'secret' },
        // CREEM_WEBHOOK_SECRET: { type: 'secret' },
      },
    },
    null,
    2
  )
);

console.log('✓ Built .cloudflare/output/v1 (Worker bundle + static assets)');
