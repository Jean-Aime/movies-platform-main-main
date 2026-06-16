/**
 * Sets JWT_PRIVATE_KEY on Convex dev deployment via management API.
 * Run: node scripts/apply-jwt-key.cjs
 */
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Read the generated key
const keyFile = path.join(__dirname, '_jwt_private_key.txt');
if (!fs.existsSync(keyFile)) {
  console.error('❌ Key file not found. Run set-convex-env.cjs first.');
  process.exit(1);
}
const pemKey = fs.readFileSync(keyFile, 'utf8').trim();

// Auth token from ~/.convex/config.json
const configPath = path.join(os.homedir(), '.convex', 'config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const accessToken = config.accessToken;

// Deployment name from .env.local
const envLocal = fs.readFileSync(path.join(__dirname, '..', '.env.local'), 'utf8');
const deploymentMatch = envLocal.match(/CONVEX_DEPLOYMENT=dev:([^\s\n#]+)/);
const deploymentName = deploymentMatch[1].trim(); // adjoining-echidna-336

console.log('🔑 Setting JWT_PRIVATE_KEY on deployment:', deploymentName);
console.log('📏 Key length:', pemKey.length);

// Convex Management API: PATCH /api/v1/deployments/{name}/env_vars
// Ref: https://docs.convex.dev/reference/management-api
const payload = JSON.stringify({
  env_vars: [
    { name: 'JWT_PRIVATE_KEY', value: pemKey },
  ]
});

const options = {
  hostname: 'api.convex.dev',
  port: 443,
  path: `/v1/deployments/${deploymentName}/env_vars`,
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload),
  }
};

const req = https.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    console.log('📡 Response status:', res.statusCode);
    console.log('📡 Response:', data);
    if (res.statusCode === 200 || res.statusCode === 204) {
      console.log('✅ JWT_PRIVATE_KEY set successfully!');
    } else {
      console.log('❌ Failed. Trying alternate API format...');
      tryAlternate(pemKey, accessToken, deploymentName);
    }
  });
});

req.on('error', (e) => {
  console.error('❌ Request error:', e.message);
  tryAlternate(pemKey, accessToken, deploymentName);
});

req.write(payload);
req.end();

function tryAlternate(pemKey, accessToken, deploymentName) {
  // Try the dashboard API format
  const payload2 = JSON.stringify([
    { name: 'JWT_PRIVATE_KEY', value: pemKey }
  ]);

  const options2 = {
    hostname: 'api.convex.dev',
    port: 443,
    path: `/v1/deployments/${deploymentName}/environment_variables`,
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payload2),
    }
  };

  const req2 = https.request(options2, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
      console.log('📡 Alternate response status:', res.statusCode);
      console.log('📡 Alternate response:', data);
    });
  });
  req2.on('error', (e) => console.error('❌ Alternate error:', e.message));
  req2.write(payload2);
  req2.end();
}
