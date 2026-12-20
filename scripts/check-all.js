// Runs every check except the link check. They only read files, so they run side by side.
const { spawn } = require('child_process');
const path = require('path');

const checks = [['build-manifest.js', '--check'], ['validate.js'], ['check-snippets.js'], ['check-render.js'], ['check-behaviour.js']];
const run = ([file, ...args]) => new Promise(done => {
  let text = '';
  const child = spawn(process.execPath, [path.join(__dirname, file), ...args]);
  child.stdout.on('data', d => { text += d; });
  child.stderr.on('data', d => { text += d; });
  child.on('close', code => { console.log(`\n== ${file} ${code ? 'FAILED' : 'ok'}\n${text.trim()}`); done(code); });
});
Promise.all(checks.map(run)).then(codes => { process.exitCode = codes.some(Boolean) ? 1 : 0; });
