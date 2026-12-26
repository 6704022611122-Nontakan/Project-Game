/** Starts the game server on a spare port-3000 slot and runs every check script. */
import { spawn, spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const dir = import.meta.dirname;
const root = path.join(dir, '..');
const tsx = path.join(root, 'node_modules', 'tsx', 'dist', 'cli.mjs');
const run = (file: string) => spawnSync(process.execPath, [tsx, file], { cwd: root, encoding: 'utf8', timeout: 120_000 });

const server = spawn(process.execPath, [tsx, 'server.ts'], { cwd: root, stdio: 'ignore' });
let failed = 0;
try {
  for (let i = 0; i < 60; i++) {
    const up = await fetch('http://localhost:3000/api/multiplayer/status').then(r => r.ok, () => false);
    if (up) break;
    await new Promise(r => setTimeout(r, 500));
  }
  for (const f of fs.readdirSync(dir).filter(f => /^(test|verify)_.*\.ts$/.test(f)).sort()) {
    const res = run(path.join('scripts', f));
    const ok = res.status === 0;
    if (!ok) failed += 1;
    console.log(`${ok ? '✅' : '❌'} ${f}`);
    if (!ok) console.log((res.stdout + res.stderr).split('\n').slice(-15).join('\n'));
  }
} finally {
  server.kill();
}
console.log(failed ? `\n${failed} script(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
