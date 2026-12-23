// Feeds that browsers can't read straight from the source, or that should be cached
// so a room full of viewers counts as one visitor.
const FEEDS = {
  "/api/events": { url: "https://w4trc.org/events.json", type: "application/json", ttl: 900 },
  "/api/repeaters": {
    url: "https://raw.githubusercontent.com/w4trc/w4trc.org/main/src/data/repeaters.json",
    type: "application/json",
    ttl: 900,
  },
  "/api/spots": { url: "https://spots.w4trc.org/spots.json", type: "application/json", ttl: 60 },
  // hamqsl.com asks for the feed to be read no more than once an hour
  "/api/solar": { url: "https://www.hamqsl.com/solarxml.php", type: "text/xml", ttl: 3600 },
};

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const feed = FEEDS[pathname];
    if (!feed) {
      if (pathname.startsWith("/api/")) return new Response("Not found", { status: 404 });
      return env.ASSETS.fetch(request);
    }
    if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });

    try {
      const res = await fetch(feed.url, {
        headers: { "user-agent": "karc-dashboard" },
        cf: { cacheEverything: true, cacheTtlByStatus: { "200-299": feed.ttl, "300-599": 0 } },
      });
      if (!res.ok) return new Response("Source unavailable", { status: 502 });
      return new Response(res.body, {
        headers: {
          "content-type": feed.type,
          "cache-control": `public, max-age=${Math.min(feed.ttl, 300)}`,
          "x-content-type-options": "nosniff",
        },
      });
    } catch (e) {
      console.error(feed.url, e);
      return new Response("Source unavailable", { status: 502 });
    }
  },
};
