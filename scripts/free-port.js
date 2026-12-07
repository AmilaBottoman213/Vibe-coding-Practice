const { execSync } = require('child_process');

const PORT = 3000;

function freePort(port) {
  try {
    if (process.platform === 'win32') {
      try {
        const stdout = execSync(`netstat -ano`).toString();
        const lines = stdout.split('\n');
        const pids = new Set();
        for (const line of lines) {
          const parts = line.trim().split(/\s+/);
          // Look for LISTENING on local port
          if (parts.length >= 5 && parts[3] === 'LISTENING' && (parts[1].endsWith(`:${port}`) || parts[1].endsWith(`]:${port}`))) {
            const pid = parseInt(parts[4], 10);
            if (pid && pid > 0 && pid !== process.pid) {
              pids.add(pid);
            }
          }
        }
        for (const pid of pids) {
          console.log(`[Port Free] Found process ${pid} listening on port ${port}. Terminating...`);
          try {
            execSync(`taskkill /F /PID ${pid}`);
          } catch (e) {}
        }
      } catch (err) {
        // netstat might fail or return empty
      }
    } else {
      try {
        const stdout = execSync(`lsof -t -i:${port}`).toString();
        const pids = stdout.trim().split('\n').map(p => parseInt(p, 10)).filter(p => p > 0 && p !== process.pid);
        for (const pid of pids) {
          console.log(`[Port Free] Found process ${pid} listening on port ${port}. Terminating...`);
          try {
            execSync(`kill -9 ${pid}`);
          } catch (e) {}
        }
      } catch (err) {
        // lsof might fail or not be installed
      }
    }
  } catch (globalErr) {
    // Silent fail to ensure we never block next dev startup
  }
}

freePort(PORT);
