/**
 * Sets JWT_PRIVATE_KEY + SITE_URL on the Convex dev deployment.
 * Uses the Convex deployment admin API directly — no shell escaping.
 *
 * Run: node scripts/set-env-api.mjs
 */
import crypto from 'crypto';
import https from 'https';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const DEPLOYMENT_HOST = 'adjoining-echidna-336.eu-west-1.convex.cloud';

// ── 1. Generate clean Ed25519 key ────────────────────────────────────────
const { privateKey } = crypto.generateKeyPairSync('ed25519');
const pemKey = privateKey
  .export({ type: 'pkcs8', format: 'pem' })
  .toString()
  .replace(/\r\n/g, '\n')
  .replace(/\r/g, '\n')
  .trim();

// ── 2. Read access token ─────────────────────────────────────────────────
const configPath = path.join(os.homedir(), '.convex', 'config.json');
const { accessToken } = JSON.parse(fs.readFileSync(configPath, 'utf8'));

// ── 3. POST to /api/update_environment_variables ─────────────────────────
const body = JSON.stringify({
  changes: [
    { name: 'JWT_PRIVATE_KEY', value: pemKey },
    { name: 'SITE_URL', value: 'http://localhost:5173' },
  ],
});

function post(host, path, token, body) {
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: host, path, method: 'POST',
      headers: {
        'Authorization': `Convex ${token}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    }, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, body: d }));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

const result = await post(DEPLOYMENT_HOST, '/api/update_environment_variables', accessToken, body);
console.log('Status:', result.status);

if (result.status === 200) {
  console.log('✓ JWT_PRIVATE_KEY and SITE_URL set successfully');
  console.log('\nKey:\n' + pemKey);
  fs.writeFileSync(path.join(__dirname, '_generated_key.pem'), pemKey, 'utf8');
} else {
  console.error('✗ Failed:', result.body);
  process.exit(1);
}
