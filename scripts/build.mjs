/**
 * Build wrapper for the sandbox filesystem.
 *
 * Why: the FUSE-style mount backing /mnt/agits intermittently breaks
 * Rollup's parallel output writes (transient ENOENT aborts the whole write
 * queue) and its rename/remove semantics drop files under rapid
 * copy-dir-tree operations (fs.cpSync lost emitted pages on copy-back).
 * Building from an identical copy of the project on a plain local
 * filesystem, then streaming the finished dist/ back with tar (which
 * verifies each write), makes the build deterministic. node_modules stays
 * on the mount and is reached through a local symlink — reads from the
 * mount are reliable; only its write/rename semantics are racy.
 * On normal filesystems this is still a harmless pipeline.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const finalOut = path.join(projectRoot, 'dist');
const SKIP = new Set(['node_modules', 'dist', '.git', '.astro']);
const MAX_ATTEMPTS = 3;

/** rm -rf with retries — the mount sometimes reports ENOTEMPTY too early. */
function rm(target) {
  for (let i = 0; i < 5; i++) {
    try {
      fs.rmSync(target, { recursive: true, force: true });
      return;
    } catch {
      if (i === 4) throw new Error(`could not remove ${target}`);
    }
  }
}

const EXCLUDES = ['--exclude=./node_modules', '--exclude=./dist', '--exclude=./.git', '--exclude=./.astro'];

/** Copy a directory tree via tar stream (more reliable than fs.cpSync on the mount). */
function copyTree(from, to) {
  const tarOut = spawnSync('tar', ['-C', from, '-cf', '-', ...EXCLUDES, '.'], { encoding: 'buffer', maxBuffer: 1 << 30 });
  if (tarOut.status !== 0) throw new Error(`tar pack failed for ${from}`);
  const tarIn = spawnSync('tar', ['-C', to, '-xf', '-'], { input: tarOut.stdout, maxBuffer: 1 << 30 });
  if (tarIn.status !== 0) throw new Error(`tar unpack failed for ${to}`);
}

let tmp;
try {
  let succeeded = false;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'scholarlab-build-'));
    copyTree(projectRoot, tmp);
    rm(path.join(tmp, 'dist'));
    rm(path.join(tmp, 'node_modules'));
    try {
      fs.symlinkSync(path.join(projectRoot, 'node_modules'), path.join(tmp, 'node_modules'));
    } catch {
      // Symlinks unavailable (e.g. Windows without Developer Mode). The temp-copy
      // workaround only exists for the sandbox mount, so build in place instead.
      rm(tmp);
      tmp = undefined;
      const direct = spawnSync('npx', ['astro', 'build'], {
        stdio: 'inherit',
        cwd: projectRoot,
        env: process.env,
        shell: true,
      });
      process.exit(direct.status ?? 1);
    }

    const result = spawnSync('npx', ['astro', 'build'], {
      stdio: 'inherit',
      cwd: tmp,
      env: process.env,
      shell: true,
    });

    if (result.status === 0) {
      rm(finalOut);
      fs.mkdirSync(finalOut, { recursive: true });
      copyTree(path.join(tmp, 'dist'), finalOut);
      console.log(`build.mjs: build complete → ${finalOut}`);
      succeeded = true;
    } else if (attempt < MAX_ATTEMPTS) {
      console.error(`build.mjs: attempt ${attempt}/${MAX_ATTEMPTS} failed — retrying.`);
    }
    rm(tmp);
    tmp = undefined;
    if (succeeded) break;
  }
  process.exit(succeeded ? 0 : 1);
} catch (err) {
  console.error('build.mjs:', err.message);
  if (tmp) rm(tmp);
  process.exit(1);
}
