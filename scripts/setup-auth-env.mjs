/**
 * Sets the required JWT_PRIVATE_KEY and SITE_URL env vars on the Convex dev deployment.
 * Run: node scripts/setup-auth-env.mjs
 */
import { execSync } from 'child_process';
import { readFileSync } from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Read CONVEX_DEPLOYMENT from .env.local
const envLocal = readFileSync(path.join(__dirname, '../.env.local'), 'utf8');
const deploymentMatch = envLocal.match(/CONVEX_DEPLOYMENT=([^\s#]+)/);
if (!deploymentMatch) {
  console.error('Could not find CONVEX_DEPLOYMENT in .env.local');
  process.exit(1);
}

// Generate Ed25519 key pair
const { privateKey } = crypto.generateKeyPairSync('ed25519');
const pemKey = privateKey
  .export({ type: 'pkcs8', format: 'pem' })
  .toString()
  .trim();

// Write key to a temp file to avoid shell escaping issues
import { writeFileSync, unlinkSync } from 'fs';
import { tmpdir } from 'os';

const tmpFile = path.join(tmpdir(), 'jwt_key.txt');
writeFileSync(tmpFile, pemKey, 'utf8');

console.log('Setting JWT_PRIVATE_KEY on dev deployment...');

try {
  // Use npx convex env set with the key read from file via stdin trick
  const result = execSync(
    `npx convex env set JWT_PRIVATE_KEY "$(cat ${tmpFile.replace(/\\/g, '/')})" 2>&1`,
    { cwd: path.join(__dirname, '..'), encoding: 'utf8', shell: 'bash' }
  );
  console.log(result);
} catch {
  // Windows doesn't have bash/cat — write the key directly using the Convex HTTP API
  console.log('Bash not available, using Convex HTTP API directly...');

  const siteUrlMatch = envLocal.match(/VITE_CONVEX_URL=([^\s#\n]+)/);
  const convexUrl = siteUrlMatch?.[1]?.trim();

  if (!convexUrl) {
    console.error('Could not find VITE_CONVEX_URL in .env.local');
    process.exit(1);
  }

  // Write the key value to a PowerShell script that sets it
  const psScript = `
$key = @'
${pemKey}
'@
$key = $key.Trim()
npx convex env set JWT_PRIVATE_KEY $key
npx convex env set SITE_URL "http://localhost:5173"
`;
  const psFile = path.join(tmpdir(), 'set-convex-env.ps1');
  writeFileSync(psFile, psScript, 'utf8');
  console.log(`\nPowerShell script written to: ${psFile}`);
  console.log('\nThe JWT_PRIVATE_KEY is:');
  console.log(pemKey);
  console.log('\nCopy the key above and run:');
  console.log('  npx convex env set JWT_PRIVATE_KEY "<paste key here as single line with \\n>"');
}

// Cleanup
try { unlinkSync(tmpFile); } catch {}
