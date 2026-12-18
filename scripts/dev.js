const { spawnSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');
const backendModules = path.join(backendDir, 'node_modules');
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

if (!fs.existsSync(backendModules)) {
  console.log('[setup] Installing backend dependencies...');
  const res = spawnSync(npmCmd, ['install'], {
    cwd: backendDir,
    stdio: 'inherit',
    shell: isWin,
  });
  if (res.status !== 0) {
    process.exit(res.status || 1);
  }
}

console.log('Starting Housely Node.js backend + Expo app...');

const backendProc = spawn(npmCmd, ['run', 'dev'], {
  cwd: backendDir,
  stdio: 'inherit',
  shell: isWin,
});

const expoProc = spawn(isWin ? 'npx.cmd' : 'npx', ['expo', 'start'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: isWin,
});

function shutdown(signal) {
  if (!backendProc.killed) backendProc.kill(signal);
  if (!expoProc.killed) expoProc.kill(signal);
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

backendProc.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`[backend] exited with code ${code}`);
  }
});

expoProc.on('exit', (code) => {
  if (!backendProc.killed) backendProc.kill('SIGTERM');
  process.exit(code || 0);
});
