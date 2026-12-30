// Runs N steps through a session on a TTY and prints the peak stdout resize listener count and any warnings as JSON.
import net from 'net';
import { createSession } from 'spawn-term';

const steps = Number(process.argv[2]);
const warnings = [];
process.on('warning', (w) => warnings.push(`${w.name}: ${w.message}`));

let peak = process.stdout.listenerCount('resize');
process.stdout.on('newListener', (event) => {
  if (event === 'resize') peak = Math.max(peak, process.stdout.listenerCount('resize') + 1);
});

const sockets = [];
const gate = net.createServer((sock) => {
  sockets.push(sock);
  if (sockets.length < steps) return;
  peak = Math.max(peak, process.stdout.listenerCount('resize'));
  for (const s of sockets) s.end();
  gate.close();
});

gate.listen(0, '127.0.0.1', () => {
  const { port } = gate.address();
  const session = createSession({ header: 'steps' });
  let done = 0;

  for (let i = 0; i < steps; i++) {
    session.spawn('node', ['-e', `require('net').connect(${port}, '127.0.0.1')`], { stdio: 'inherit' }, { group: `step-${i}` }, () => {
      if (++done < steps) return;
      session.waitAndClose(() => {
        // Defer one tick so any process.emitWarning queued during render or exit lands before serializing.
        process.nextTick(() => process.stderr.write(`\nRESULT ${JSON.stringify({ peak, warnings })}\n`));
      });
    });
  }
});
