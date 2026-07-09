import { httpRouter } from 'convex/server';
import { httpAction } from './_generated/server';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const http = httpRouter();

// OPTIONS preflight
http.route({
  path: '/bunny/create',
  method: 'OPTIONS',
  handler: httpAction(async () => new Response(null, { status: 204, headers: CORS })),
});

// POST /bunny/create — creates a video slot in Bunny, returns { guid, libraryId }
http.route({
  path: '/bunny/create',
  method: 'POST',
  handler: httpAction(async (_, request) => {
    const apiKey = process.env.BUNNY_API_KEY;
    const libraryId = process.env.BUNNY_LIBRARY_ID;

    if (!apiKey || !libraryId) {
      return new Response(JSON.stringify({ error: 'Bunny env vars not configured on Convex' }), {
        status: 500, headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    let title = 'Untitled';
    try { ({ title } = await request.json()); } catch { /* use default */ }

    const res = await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos`, {
      method: 'POST',
      headers: { AccessKey: apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });

    if (!res.ok) {
      const text = await res.text();
      return new Response(JSON.stringify({ error: `Bunny API error: ${res.status} ${text}` }), {
        status: 502, headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    const data = await res.json();
    return new Response(JSON.stringify({ guid: data.guid, libraryId }), {
      status: 200, headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }),
});

export default http;
