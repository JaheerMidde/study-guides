// Runs every check except the link check. Fast Node checks run side by side;
// browser checks run one at a time on CI so they do not starve a 2-vCPU runner.
const { spawn } = require('child_process');
const path = require('path');

const nodeChecks = [['build-manifest.js', '--check'], ['validate.js'], ['check-snippets.js']];
const browserChecks = [['check-behaviour.js'], ['check-render.js']];
const run = ([file, ...args]) => new Promise(done => {
  let text = '';
  const child = spawn(process.execPath, [path.join(__dirname, file), ...args]);
  child.stdout.on('data', d => { text += d; });
  child.stderr.on('data', d => { text += d; });
  child.on('close', code => { console.log(`\n== ${file} ${code ? 'FAILED' : 'ok'}\n${text.trim()}`); done(code); });
});

(async () => {
  const codes = await Promise.all(nodeChecks.map(run));
  if (process.env.CI) {
    for (const c of browserChecks) codes.push(await run(c));
  } else {
    codes.push(...await Promise.all(browserChecks.map(run)));
  }
  process.exitCode = codes.some(Boolean) ? 1 : 0;
})();
