/// <reference types="vitest/config" />
import { rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin, type ResolvedConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const historicalHeroClip = 'hero/ubicaciones-15s-color-retorno.mp4';

// Keep the unused original in public/ for historical reference, but not in
// production artifacts: Cloudflare Pages rejects assets larger than 25 MiB.
function excludeHistoricalHeroClip(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'garu:exclude-historical-hero-clip',
    apply: 'build',
    configResolved(resolvedConfig) {
      config = resolvedConfig;
    },
    writeBundle(output) {
      const artifact = resolve(config.root, output.dir ?? config.build.outDir, historicalHeroClip);
      const original = resolve(config.publicDir, historicalHeroClip);
      if (artifact === original) {
        throw new Error('Production output must not replace the original hero asset.');
      }
      rmSync(artifact, { force: true });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), excludeHistoricalHeroClip()],
  test: {
    environment: 'node',
    globals: true,
    include: ['src/__tests__/**/*.test.{ts,tsx}'],
  },
});
