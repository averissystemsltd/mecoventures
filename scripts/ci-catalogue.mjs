// A read-only local PostgREST fixture for builds on public pull requests.
import { createServer } from 'node:http';

createServer((req, res) => {
  if (req.method !== 'GET' || !req.url.startsWith('/rest/v1/')) {
    res.writeHead(404).end();
    return;
  }
  const settings = { company_name: 'Mariners Ecoventures', show_public_prices: false };
  const rows = req.url.startsWith('/rest/v1/site_settings?') ? [settings] : [];
  const single = req.headers.accept?.includes('vnd.pgrst.object');
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(single ? rows[0] ?? null : rows));
}).listen(54321, '127.0.0.1');
