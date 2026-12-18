const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

function runStep(label, args, cwd) {
  console.log(`\n==> ${label}`);
  const result = spawnSync(npmCmd, args, {
    cwd,
    stdio: 'inherit',
    shell: isWin,
  });
  if (result.status !== 0) {
    console.error(`Step failed: ${label}`);
    process.exit(result.status || 1);
  }
}

function copyEnvIfMissing(dir) {
  const example = path.join(dir, '.env.example');
  const target = path.join(dir, '.env');
  if (fs.existsSync(example) && !fs.existsSync(target)) {
    fs.copyFileSync(example, target);
    console.log(`Created ${path.relative(rootDir, target)} from .env.example`);
  }
}

copyEnvIfMissing(rootDir);
copyEnvIfMissing(backendDir);

runStep('Installing Expo app dependencies', ['install'], rootDir);
runStep('Installing Node.js backend dependencies', ['install'], backendDir);
runStep('Seeding Housely backend database', ['run', 'seed'], backendDir);

console.log('\nNode.js + Expo setup complete! Run `npm run dev` to start both servers.');
