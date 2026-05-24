const { spawn } = require('child_process');
const path = require('path');
const { execSync } = require('child_process');

const projectRoot = path.join(__dirname, '..');
const reactScripts = require.resolve('react-scripts/bin/react-scripts.js');

function freePorts() {
  execSync(`"${process.execPath}" scripts/free-port.js 3000 3001`, {
    cwd: projectRoot,
    stdio: 'inherit',
  });
}

function spawnProcess(args, extraEnv = {}) {
  return spawn(process.execPath, args, {
    cwd: projectRoot,
    stdio: 'inherit',
    env: {
      ...process.env,
      ...extraEnv,
    },
  });
}

freePorts();

const server = spawnProcess(['server/server.js']);
const client = spawnProcess([reactScripts, 'start'], {
  NODE_OPTIONS: '--openssl-legacy-provider',
  BROWSER: 'none',
  PORT: '3000',
});

let shuttingDown = false;

function shutdown(code = 0) {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  server.kill();
  client.kill();
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
server.on('exit', (code) => {
  if (code) {
    shutdown(code);
  }
});
client.on('exit', (code) => {
  if (code) {
    shutdown(code);
  }
});

console.log('Starting API on http://localhost:3001 and app on http://localhost:3000');
