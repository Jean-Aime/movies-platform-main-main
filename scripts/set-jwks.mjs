/**
 * Generates RSA key pair, sets JWT_PRIVATE_KEY + JWKS on Convex dev deployment.
 * Run: node scripts/set-jwks.mjs
 */
import crypto from 'crypto';
import https from 'https';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { accessToken } = JSON.parse(
  fs.readFileSync(path.join(os.homedir(), '.convex', 'config.json'), 'utf8')
);

// Generate RSA 2048 key pair
const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

const privatePem = privateKey.replace(/\r\n/g, '\n').trim();

// Build JWKS from the public key
const pubKeyObj = crypto.createPublicKey({ key: publicKey, format: 'pem', type: 'spki' });
const jwk = pubKeyObj.export({ format: 'jwk' });
const jwks = JSON.stringify({
  keys: [{ ...jwk, use: 'sig', alg: 'RS256', kid: 'convex-key-1' }],
});

console.log('Private key length:', privatePem.length);
console.log('JWKS:', jwks);

// Set all three env vars at once
const body = JSON.stringify({
  changes: [
    { name: 'JWT_PRIVATE_KEY', value: privatePem },
    { name: 'JWKS', value: jwks },
    { name: 'SITE_URL', value: 'http://localhost:5173' },
  ],
});

function post(host, path, token, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: host,
        path,
        method: 'POST',
        headers: {
          Authorization: `Convex ${token}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
        },
      },
      (res) => {
        let d = '';
        res.on('data', (c) => (d += c));
        res.on('end', () => resolve({ status: res.statusCode, body: d }));
      }
    );
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

const result = await post(
  'adjoining-echidna-336.eu-west-1.convex.cloud',
  '/api/update_environment_variables',
  accessToken,
  body
);

if (result.status === 200) {
  console.log('\n✓ JWT_PRIVATE_KEY, JWKS, and SITE_URL all set successfully');
} else {
  console.error('✗ Failed:', result.status, result.body);
  process.exit(1);
}
