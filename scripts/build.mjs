// Builds dist/core.js, one ES module bundle of src/index.js, to check the package has no browser-only code in it (the
// test reads it). Consumers import src/ directly.
import {build} from 'esbuild';
import {rmSync} from 'node:fs';

rmSync('dist', {recursive: true, force: true});
await build({entryPoints: ['src/index.js'], bundle: true, format: 'esm', platform: 'neutral', outfile: 'dist/core.js', logLevel: 'warning'});
