// Vercel serverless function: POST /api/interest
import {handleInterest} from './_interest.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error: 'Method not allowed.'});
  const [status, json] = await handleInterest(req.body, process.env.SLACK_WEBHOOK_URL);
  res.status(status).json(json);
}
