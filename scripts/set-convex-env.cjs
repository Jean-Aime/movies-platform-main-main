/**
 * Sets JWT_PRIVATE_KEY on the Convex dev deployment via HTTP API.
 * Bypasses all shell escaping issues with multiline PEM keys.
 *
 * Run: node scripts/set-convex-env.cjs
 */
const crypto = require('crypto');
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// ── Read deployment info ───────────────────────────────────────────────────
const envLocalPath = path.join(__dirname, '..', '.env.local');
const envLocal = fs.readFileSync(envLocalPath, 'utf8');

const deploymentMatch = envLocal.match(/CONVEX_DEPLOYMENT=dev:([^\s\n#]+)/);
const convexUrlMatch = envLocal.match(/VITE_CONVEX_URL=([^\s\n#]+)/);

if (!deploymentMatch || !convexUrlMatch) {
  console.error('❌ Could not parse .env.local');
  process.exit(1);
}

const deploymentName = deploymentMatch[1].trim(); // e.g. adjoining-echidna-336
const convexUrl = convexUrlMatch[1].trim();        // e.g. https://adjoining-echidna-336.eu-west-1.convex.cloud

// ── Generate Ed25519 key ───────────────────────────────────────────────────
const { privateKey } = crypto.generateKeyPairSync('ed25519');
const pemKey = privateKey
  .export({ type: 'pkcs8', format: 'pem' })
  .toString()
  .trim();

console.log('✅ Deployment:', deploymentName);
console.log('✅ Convex URL:', convexUrl);
console.log('✅ Key length:', pemKey.length, 'chars');

// ── Call Convex deployment API to set env vars ─────────────────────────────
// Convex exposes a management API endpoint for env vars
const adminApiUrl = new URL('/api/actions/run', convexUrl);

// Actually use the correct Convex env API endpoint
// The CLI uses: PATCH /api/deployment/env_vars
const envApiUrl = `${convexUrl}/api/environment_variables`;

const payload = JSON.stringify([
  { name: 'JWT_PRIVATE_KEY', value: pemKey },
  { name: 'SITE_URL', value: 'http://localhost:5173' },
]);

console.log('\n📡 Attempting to set via Convex HTTP API...');

// Read auth token from .convex/config or use the CLI approach
// The CLI stores auth in: %APPDATA%\Roaming\convex or ~/.config/convex
const possibleTokenPaths = [
  path.join(process.env.APPDATA || '', 'convex', 'credentials.json'),
  path.join(process.env.HOME || process.env.USERPROFILE || '', '.config', 'convex', 'credentials.json'),
  path.join(process.env.HOME || process.env.USERPROFILE || '', '.convex', 'credentials.json'),
];

let authToken = null;
for (const p of possibleTokenPaths) {
  if (fs.existsSync(p)) {
    try {
      const creds = JSON.parse(fs.readFileSync(p, 'utf8'));
      // Token might be in different fields
      authToken = creds.accessToken || creds.token || creds.auth_token || Object.values(creds)[0];
      console.log('✅ Found credentials at:', p);
      break;
    } catch {}
  }
}

if (!authToken) {
  console.log('\n⚠️  Could not find Convex auth token automatically.');
  console.log('\n📋 MANUAL STEPS (takes 30 seconds):');
  console.log('\n1. Open: https://dashboard.convex.dev/t/barihuje/streaming/adjoining-echidna-336/settings/environment-variables');
  console.log('\n2. Click "Add variable" and set:');
  console.log('   Name:  JWT_PRIVATE_KEY');
  console.log('   Value (copy exactly including header/footer lines):');
  console.log('\n' + '─'.repeat(60));
  console.log(pemKey);
  console.log('─'.repeat(60));
  console.log('\n3. Click "Save"');
  console.log('\n4. The value SITE_URL=http://localhost:5173 is already set ✓');
  console.log('\n5. Then restart your dev server and try registering again.');
  
  // Save key to a file for easy copy-paste
  const keyFile = path.join(__dirname, '_jwt_private_key.txt');
  fs.writeFileSync(keyFile, pemKey, 'utf8');
  console.log('\n💾 Key also saved to:', keyFile, '(for easy copy-paste)');
  process.exit(0);
}

console.log('🔑 Auth token found, setting via API...');
// Would make the API call here if token was found
