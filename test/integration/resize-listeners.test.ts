import assert from 'assert';
import { spawnSync } from 'child_process';
import path from 'path';
import { createSession } from 'spawn-term';
import url from 'url';

const __dirname = path.dirname(typeof __filename !== 'undefined' ? __filename : url.fileURLToPath(import.meta.url));

const FIXTURE = path.join(__dirname, '..', 'fixtures', 'many-steps.mjs');
const STEPS = 12;

// script(1) gives the fixture a real TTY; the pty needs nonzero rows or Ink renders one step row.
// stdin is /dev/null: BSD/macOS script fails on an inherited stdin that is a socket or pipe, and the fixture reads no input.
function runOnPty(steps: number): { peak: number; warnings: string[] } {
  const command = `stty rows 40 cols 120; exec node ${FIXTURE} ${steps}`;
  const args = process.platform === 'linux' ? ['-qec', `sh -c '${command}'`, '/dev/null'] : ['-q', '/dev/null', 'sh', '-c', command];
  const res = spawnSync('script', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const output = `${res.stdout}${res.stderr}`;
  const match = /RESULT (\{.*\})/.exec(output);
  if (!match) throw new Error(`script(1) produced no result${res.error ? `: ${res.error.message}` : ''}\n${output}`);
  return JSON.parse(match[1]);
}

describe('resize listeners on a TTY', () => {
  if (typeof createSession === 'undefined') {
    return console.log(`Not available in ${process.versions.node}`);
  }
  if (process.platform === 'win32') return console.log('Skipping: needs a pseudo-terminal from script(1)');

  it('keeps one resize listener on stdout however many steps run', () => {
    const result = runOnPty(STEPS);
    assert.deepEqual(result.warnings, []);
    assert.ok(result.peak <= 2, `peak resize listeners ${result.peak}`);
  });
});
