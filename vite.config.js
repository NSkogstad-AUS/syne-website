import {defineConfig, loadEnv} from 'vite';
import {handleInterest} from './api/_interest.js';

// Serves POST /api/interest in `npm run dev` with the same handler Vercel runs in production.
export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {plugins: [{name: 'interest-api', configureServer(server){
    server.middlewares.use('/api/interest', (req, res) => {
      const send = (status, json) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(json)); };
      if (req.method !== 'POST') return send(405, {error: 'Method not allowed.'});
      let raw = ''; req.on('data', c => { raw += c; if (raw.length > 1e4) req.destroy(); });
      req.on('end', async () => { let body; try { body = JSON.parse(raw); } catch { return send(400, {error: 'Invalid request.'}); }
        send(...await handleInterest(body, env.SLACK_WEBHOOK_URL)); });
    });
  }}]};
});
