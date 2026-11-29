import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const targetArg = process.argv[2] || '';
const allowedTargets = new Set(['', '--win', '--mac', '--linux', '--dir']);

if (!allowedTargets.has(targetArg)) {
  console.error('Uso: node scripts/build-desktop.mjs [--win | --mac | --linux | --dir]');
  process.exit(1);
}

function run(cmd, args, envExtra = {}) {
  const result = spawnSync(cmd, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: { ...process.env, ...envExtra },
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

console.log('1/2 Compilando interfaz web offline para escritorio...');
run('npx', ['vite', 'build'], { ELECTRON_BUILD: 'true' });

const hasElectron = fs.existsSync(path.resolve('node_modules/electron'));
const hasBuilder = fs.existsSync(path.resolve('node_modules/electron-builder'));

if (!hasElectron || !hasBuilder) {
  console.log('Instalando dependencias de empaquetado de escritorio (electron + electron-builder)...');
  run('npm', ['install', '--no-save', 'electron@35', 'electron-builder@25']);
}

console.log('2/2 Generando instalador standalone de escritorio en carpeta release/...');
const builderArgs = ['electron-builder', '--config', 'electron-builder.yml'];
if (targetArg) {
  builderArgs.push(targetArg);
}
run('npx', builderArgs);

console.log('\nInstalador generado correctamente en la carpeta ./release/');
