/**
 * Sets JWT_PRIVATE_KEY directly via Convex deployment API.
 * Run: node scripts/set-jwt-key.mjs
 */
import crypto from 'crypto';
import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

// Read env.local
const envLocal = fs.readFileSync(path.join(root, '.env.local'), 'utf8');

const deploymentMatch = envLocal.match(/CONVEX_DEPLOYMENT=dev:([^\s#\n]+)/);
const deploymentName = deploymentMatch?.[1]?.trim();

const urlMatch = envLocal.match(/VITE_CONVEX_URL=([^\s#\n]+)/);
const convexUrl = urlMatch?.[1]?.trim(); // e.g. https://adjoining-echidna-336.eu-west-1.convex.cloud

if (!deploymentName || !convexUrl) {
  console.error('Could not parse .env.local');
  process.exit(1);
}

// Generate Ed25519 private key
const { privateKey } = crypto.generateKeyPairSync('ed25519');
const pemKey = privateKey
  .export({ type: 'pkcs8', format: 'pem' })
  .toString()
  .trim();

console.log('Deployment:', deploymentName);
console.log('Convex URL:', convexUrl);
console.log('Key generated, length:', pemKey.length);

// Use npx convex env set via a temp PowerShell that writes the key to a var properly
// Write the PEM to a JSON payload file to avoid shell quoting entirely
const payload = JSON.stringify({
  changes: [{ name: 'JWT_PRIVATE_KEY', value: pemKey }],
});

const payloadFile = path.join(root, 'scripts', '_payload.json');
fs.writeFileSync(payloadFile, payload);

console.log('\nPayload written. Key value:');
console.log(pemKey);
console.log('\nNow run the following command to set it (it reads the payload file):');
console.log('npx convex env set JWT_PRIVATE_KEY "$(cat scripts/_payload.json)"');
console.log('\nOR paste this entire line in your terminal:\n');

// Build the one-liner escaped key for direct pasting
const escapedKey = pemKey.replace(/\n/g, '\\n');
console.log(`npx convex env set JWT_PRIVATE_KEY "${escapedKey}"`);
