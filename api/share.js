// Short share links for Take turns: stores one strip (photos + settings) in Vercel Blob
// and hands back a short id. The store is private (photos are only read through this function)
// and every strip deletes itself after 7 days (ttlDays).
import { put, get } from '@vercel/blob';
import { randomBytes } from 'node:crypto';

const MAX_PHOTO = 150_000; // bytes of base64 per photo (a 210x280 JPEG is ~10-20 KB)
const ok = id => typeof id === 'string' && /^[A-Za-z0-9_-]{8,24}$/.test(id);

function clean(b) {
  if (!b || typeof b !== 'object') return null;
  const n = [2, 3, 4].includes(b.n) ? b.n : null;
  const p = Array.isArray(b.p) ? b.p : null;
  if (!n || !p || p.length !== n) return null;
  for (const x of p) if (typeof x !== 'string' || !x.startsWith('data:image/jpeg;base64,') || x.length > MAX_PHOTO) return null;
  const str = (v, max) => (typeof v === 'string' && v.length <= max ? v : null);
  const c = Array.isArray(b.c) ? b.c.slice(0, 40).filter(s => Array.isArray(s) && typeof s[0] === 'string').map(s => [s[0].slice(0, 200), str(s[1], 20)]) : null;
  return { n, l: str(b.l, 20), t: str(b.t, 20), f: str(b.f, 20), c, p };
}

export default async function handler(req, res) {
  try {
    if (req.method === 'POST') {
      const data = clean(typeof req.body === 'string' ? JSON.parse(req.body) : req.body);
      if (!data) return res.status(400).json({ error: 'bad strip' });
      const id = randomBytes(9).toString('base64url');
      await put(`s/${id}.json`, JSON.stringify(data), { access: 'private', contentType: 'application/json', addRandomSuffix: false, ttlDays: 7 });
      return res.status(200).json({ id });
    }
    if (req.method === 'GET') {
      const id = req.query.id;
      if (!ok(id)) return res.status(400).json({ error: 'bad id' });
      const blob = await get(`s/${id}.json`, { access: 'private' }).catch(() => null);
      if (!blob || blob.statusCode !== 200) return res.status(404).json({ error: 'expired' });
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'private, max-age=300');
      return res.status(200).send(await new Response(blob.stream).text());
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).end();
  } catch (e) {
    return res.status(500).json({ error: 'storage' });
  }
}
