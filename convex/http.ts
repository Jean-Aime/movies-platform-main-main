import { httpRouter } from 'convex/server';
import { httpAction } from './_generated/server';

const http = httpRouter();

// POST /bunny/create?title=MovieTitle
// Creates a video slot in Bunny and returns the GUID
http.route({
  path: '/bunny/create',
  method: 'POST',
  handler: httpAction(async (_, request) => {
    const apiKey = process.env.BUNNY_API_KEY;
    const libraryId = process.env.BUNNY_LIBRARY_ID;

    if (!apiKey || !libraryId) {
      return new Response(JSON.stringify({ error: 'Bunny not configured' }), { status: 500 });
    }

    const { title } = await request.json();

    const res = await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos`, {
      method: 'POST',
      headers: { 'AccessKey': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });

    if (!res.ok) {
      return new Response(JSON.stringify({ error: 'Failed to create video on Bunny' }), { status: 500 });
    }

    const data = await res.json();
    return new Response(JSON.stringify({ guid: data.guid, libraryId }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }),
});

// OPTIONS preflight for /bunny/create
http.route({
  path: '/bunny/create',
  method: 'OPTIONS',
  handler: httpAction(async () => new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })),
});

// PUT /bunny/upload?videoId=GUID
// Proxies the video file upload to Bunny
http.route({
  path: '/bunny/upload',
  method: 'PUT',
  handler: httpAction(async (_, request) => {
    const apiKey = process.env.BUNNY_API_KEY;
    const libraryId = process.env.BUNNY_LIBRARY_ID;
    const url = new URL(request.url);
    const videoId = url.searchParams.get('videoId');

    if (!apiKey || !libraryId || !videoId) {
      return new Response(JSON.stringify({ error: 'Missing params' }), { status: 400 });
    }

    const videoBuffer = await request.arrayBuffer();

    const res = await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos/${videoId}`, {
      method: 'PUT',
      headers: { 'AccessKey': apiKey, 'Content-Type': 'application/octet-stream' },
      body: videoBuffer,
    });

    return new Response(JSON.stringify({ success: res.ok }), {
      status: res.ok ? 200 : 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }),
});

// OPTIONS preflight for /bunny/upload
http.route({
  path: '/bunny/upload',
  method: 'OPTIONS',
  handler: httpAction(async () => new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })),
});

export default http;
