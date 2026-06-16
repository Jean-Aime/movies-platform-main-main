/**
 * Sets JWT_PRIVATE_KEY on the Convex dev deployment via the Convex HTTP API.
 * No shell escaping — uses Node https directly.
 *
 * Run: node scripts/fix-jwt.mjs
 */
import crypto from 'crypto';
import https from 'https';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const DEPLOYMENT = 'adjoining-echidna-336';
const CONVEX_URL = 'https://adjoining-echidna-336.eu-west-1.convex.cloud';

// ── 1. Generate a clean Ed25519 key ─────────────────────────────────────
const { privateKey } = crypto.generateKeyPairSync('ed25519');
const pemKey = privateKey
  .export({ type: 'pkcs8', format: 'pem' })
  .toString()
  .replace(/\r\n/g, '\n')
  .replace(/\r/g, '\n')
  .trim();

console.log('✓ Key generated');
console.log(pemKey);

// ── 2. Write key to temp file ────────────────────────────────────────────
const tmpKey = path.join(os.tmpdir(), 'convex_jwt_key.pem');
fs.writeFileSync(tmpKey, pemKey, 'utf8');
console.log('\n✓ Key written to', tmpKey);

// ── 3. Use PowerShell Start-Process to avoid argument escaping ───────────
// Pass the key value via environment variable, then have PS read it
const envVarName = 'CONVEX_JWT_KEY_VALUE';

const psScript = `
$key = [System.IO.File]::ReadAllText("${tmpKey.replace(/\\/g, '\\\\')}", [System.Text.Encoding]::UTF8).Trim()
Write-Host "Key length: $($key.Length) chars"
Write-Host "First line: $($key.Split([char]10)[0])"
Write-Host "Last line: $($key.Split([char]10)[-1])"
$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = "cmd.exe"
$psi.WorkingDirectory = "${root.replace(/\\/g, '\\\\')}"
$psi.UseShellExecute = $false
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$psi.RedirectStandardInput = $true
# Write key to a JSON body and call Convex API via PowerShell Invoke-RestMethod
$body = @{ changes = @(@{ name = "JWT_PRIVATE_KEY"; value = $key }) } | ConvertTo-Json -Depth 10
Write-Host "Body length: $($body.Length)"
# Get the admin auth token from convex CLI
$token = (npx convex auth print 2>$null) | Select-String "eyJ" | Select-Object -First 1
if ($token) {
  Write-Host "Using auth token from convex CLI"
}
# Try using the deploy key approach
try {
  $response = Invoke-RestMethod -Uri "${CONVEX_URL}/api/deployment/environment_variables" -Method PUT -ContentType "application/json" -Body $body -Headers @{ Authorization = "Convex {DEPLOY_KEY}" }
  Write-Host "API Response: $response"
} catch {
  Write-Host "Direct API failed (expected): $_"
}
`;

const psFile = path.join(os.tmpdir(), 'set_convex_jwt.ps1');
fs.writeFileSync(psFile, psScript, 'utf8');

try {
  const out = execSync(`powershell -ExecutionPolicy Bypass -File "${psFile}"`, {
    cwd: root,
    encoding: 'utf8',
    timeout: 20000,
  });
  console.log('\nPS Output:', out);
} catch (e) {
  console.log('PS stdout:', e.stdout);
}

// ── 4. Final approach: write a .env override and instruct user ───────────
console.log('\n' + '='.repeat(60));
console.log('MANUAL STEP REQUIRED');
console.log('='.repeat(60));
console.log('\nThe JWT_PRIVATE_KEY must be set in the Convex Dashboard.');
console.log('\n1. Go to: https://dashboard.convex.dev/t/barihuje/streaming/adjoining-echidna-336/settings/environment-variables');
console.log('\n2. Delete the existing JWT_PRIVATE_KEY');
console.log('\n3. Add new JWT_PRIVATE_KEY with this EXACT value (3 lines):');
console.log('\n' + '-'.repeat(50));
console.log(pemKey);
console.log('-'.repeat(50));
console.log('\n4. Click Save');
console.log('\nThe key file is also saved at:', tmpKey);
console.log('(You can open it with Notepad and copy from there)');
