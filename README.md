# KARC dashboard

A club-branded ham dashboard for a TV at meetings and events, or for anyone at home. It fits on one screen without scrolling on a TV or big monitor, and stacks into one column on a phone.

It shows weather radar, day/night, HF absorption and aurora maps, the sun and solar activity, the Kingsport forecast and weather alerts, HF band conditions, members on the air, upcoming events and the club repeaters.

## Changing what it shows

Edit `public/config.js`: the radar, map and sun pictures, how long each stays up and the net time.

Events and repeaters come from w4trc.org, so they update when the website does. Member spots come from spots.w4trc.org.

## Files

| File | What it does |
|---|---|
| `public/` | The page |
| `worker.js` | Cached copies of the feeds that browsers can't read directly |
| `wrangler.jsonc` | Cloudflare settings |

hamqsl.com asks that its feed be read no more than once an hour and credited. `worker.js` and the footer take care of that, so keep both.

## Run it

```bash
npx wrangler dev
```

Nothing deploys automatically. After a change, run `npx wrangler deploy` while signed in to the club's Cloudflare account. It goes live at <https://dashboard.w4trc.org>.
