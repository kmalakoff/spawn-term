import assert from 'assert';
import path from 'path';
import { createSession } from 'spawn-term';
import url from 'url';

const __dirname = path.dirname(typeof __filename !== 'undefined' ? __filename : url.fileURLToPath(import.meta.url));

describe('pipe completion with sustained output', () => {
  if (typeof createSession === 'undefined') {
    return console.log(`Not available in ${process.versions.node}`);
  }
  const FIXTURE = path.join(__dirname, '..', 'fixtures', 'sustained-output.js');

  it('stdio=inherit pipes should complete without hanging', (done) => {
    const session = createSession();

    session.spawn('node', [FIXTURE], { stdio: 'inherit' }, {}, (err, res) => {
      if (err) {
        session.close();
        return done(new Error(`Process failed: ${err.message}`));
      }

      assert.ok(res);
      session.waitAndClose(done);
    });
  });

  it('encoding pipes should receive complete output', (done) => {
    const session = createSession();
    session.spawn('node', [FIXTURE], { encoding: 'utf8' }, {}, (err, res) => {
      if (err) {
        session.close();
        return done(err);
      }
      if (!res) {
        session.close();
        done(new Error('No response'));
        return;
      }

      assert.ok(res.stdout);
      assert.ok(res.stdout.includes('✓ 50 tests completed'), 'Should receive complete output');
      assert.ok(res.stdout.includes('test 1'), 'Should receive beginning of output');
      assert.ok(res.stdout.includes('test 50'), 'Should receive end of output');

      session.waitAndClose(done);
    });
  });
});
