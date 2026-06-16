/**
 * Generates an Ed25519 key and sets it as JWT_PRIVATE_KEY on the Convex dev deployment.
 * Run: node scripts/set-jwt-key.cjs
 */
const crypto = require('crypto');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Generate key
const { privateKey } = crypto.generateKeyPairSync('ed25519');
const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString().trim();

// Write to temp file
const tmpFile = path.join(os.tmpdir(), '_convex_jwt_key.txt');
fs.writeFileSync(tmpFile, pem, 'utf8');

console.log('Generated key saved to:', tmpFile);
console.log('\nKey value (one-line escaped):');
const oneLine = pem.replace(/\n/g, '\\n');
console.log(oneLine);

// Try to set via Convex CLI using PowerShell here-string
const psCode = `
$key = Get-Content -Raw "${tmpFile.replace(/\\/g, '\\\\')}"
$key = $key.Trim()
& npx convex env set JWT_PRIVATE_KEY "$key"
`;

const psFile = path.join(os.tmpdir(), '_set_convex_jwt.ps1');
fs.writeFileSync(psFile, psCode, 'utf8');

console.log('\nRunning PowerShell to set JWT_PRIVATE_KEY...');
try {
  const result = execSync(
    `powershell -ExecutionPolicy Bypass -File "${psFile}"`,
    { cwd: path.join(__dirname, '..'), encoding: 'utf8', stdio: 'pipe' }
  );
  console.log(result);
} catch (e) {
  console.error('PowerShell failed:', e.stdout || e.message);
}

// Cleanup
try { fs.unlinkSync(tmpFile); fs.unlinkSync(psFile); } catch {}
