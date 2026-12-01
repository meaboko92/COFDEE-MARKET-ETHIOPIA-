import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const requiredFiles = [
  'src/App.jsx',
  'src/AdminPanel.jsx',
  'src/ExecutiveDashboard.jsx',
  'src/CustomerVerificationPanel.jsx',
  'src/lib/supabase.js',
  'index.html',
];

const missing = [];
for (const file of requiredFiles) {
  try { await access(resolve(file)); }
  catch { missing.push(file); }
}

const app = await readFile(resolve('src/App.jsx'), 'utf8');
const requiredImports = [
  './AdminPanel',
  './ExecutiveDashboard',
  './CustomerVerificationPanel',
  './MarketAssistant',
  './SupplierListingPanel',
];
const missingImports = requiredImports.filter((item) => !app.includes(item));

if (missing.length || missingImports.length) {
  if (missing.length) console.error('Missing required files:', missing.join(', '));
  if (missingImports.length) console.error('Missing app integrations:', missingImports.join(', '));
  process.exitCode = 1;
} else {
  console.log('MEA BOKO smoke check passed: core app, admin, dashboard, verification and AI modules are present.');
}
