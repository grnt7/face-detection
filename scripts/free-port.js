const { execSync } = require('child_process');
const path = require('path');

const SYSTEM32 = path.join(process.env.WINDIR || 'C:\\Windows', 'System32');

function freePortWindows(port) {
  const netstat = path.join(SYSTEM32, 'netstat.exe');
  const taskkill = path.join(SYSTEM32, 'taskkill.exe');
  const findstr = path.join(SYSTEM32, 'findstr.exe');

  try {
    const output = execSync(`"${netstat}" -ano | "${findstr}" :${port}`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      shell: true,
    });

    const pids = new Set();
    for (const line of output.split('\n')) {
      if (!line.includes('LISTENING')) {
        continue;
      }

      const parts = line.trim().split(/\s+/);
      const pid = parts[parts.length - 1];
      if (pid && pid !== '0') {
        pids.add(pid);
      }
    }

    for (const pid of pids) {
      if (Number(pid) === process.pid) {
        continue;
      }

      try {
        execSync(`"${taskkill}" /PID ${pid} /F`, { stdio: 'ignore' });
        console.log(`Freed port ${port} (stopped process ${pid})`);
      } catch (_) {
        // Process may have already exited.
      }
    }
  } catch (_) {
    // Port is already free.
  }
}

function freePortUnix(port) {
  try {
    execSync(`lsof -ti:${port} | xargs kill -9`, { stdio: 'ignore', shell: true });
    console.log(`Freed port ${port}`);
  } catch (_) {
    // Port is already free.
  }
}

function freePort(port) {
  if (process.platform === 'win32') {
    freePortWindows(port);
    return;
  }

  freePortUnix(port);
}

const ports = process.argv.slice(2).map(Number).filter(Boolean);
if (ports.length === 0) {
  freePort(3000);
  freePort(3001);
} else {
  ports.forEach(freePort);
}
