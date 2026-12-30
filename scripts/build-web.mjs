// Builds the React client and copies the production bundle into the
// Serverpod server's web/app directory so FlutterRoute can serve it.
import { execSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const clientDir = join(repoRoot, 'client');
const targetDir = join(repoRoot, 'skillsphere_server', 'web', 'app');

console.log('Building React client...');
execSync('npm run build', { cwd: clientDir, stdio: 'inherit', shell: true });

rmSync(targetDir, { recursive: true, force: true });
cpSync(join(clientDir, 'dist'), targetDir, { recursive: true });
console.log(`Copied client build to ${targetDir}`);
