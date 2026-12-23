{
  const C = window.KARC;
  // A saved copy of the feeds, used only by previews that can't reach the internet
  const SAVED = window.SAVED || null;
  const $ = (id) => document.getElementById(id);
  const TZ = "America/New_York";
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  // Build elements from text, never markup: feeds hold words other people typed.
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids.filter((k) => k != null && k !== ""));
    return n;
  };

  const get = async (key, url, type = "json") => {
    if (SAVED) return SAVED[key];
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    return r[type]();
  };

  // Run now and then on a timer. On failure keep the last good picture and try again.
  const every = (minutes, id, source, load) => {
    let shown = false;
    const run = async () => {
      let next = minutes;
      try {
        await load();
        shown = true;
      } catch (e) {
        console.warn(id, e);
        next = Math.min(minutes, 2);
        if (!shown && $(id)) $(id).replaceChildren(el("p", { className: "note", textContent: `Can't reach ${source} right now. Trying again shortly.` }));
      }
      setTimeout(run, next * 60000);
    };
    run();
  };

  /* Clocks and the Sunday net */
  const eastern = (d = new Date()) => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "long", hourCycle: "h23" })
        .formatToParts(d).map((x) => [x.type, x.value]));
    return { day: `${p.year}-${p.month}-${p.day}`, weekday: DAYS.indexOf(p.weekday), minutes: +p.hour * 60 + +p.minute };
  };
  let status = { onAir: true, noNetDates: [] };

  const tick = () => {
    const now = new Date();
    const f = (o, tz) => new Intl.DateTimeFormat("en-US", { timeZone: tz, ...o }).format(now);
    $("local").textContent = f({ hour: "numeric", minute: "2-digit" }, TZ);
    $("date").textContent = f({ weekday: "short", month: "long", day: "numeric" }, TZ);
    $("utc").textContent = f({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }, "UTC");
    $("utcdate").textContent = "UTC, " + f({ month: "short", day: "numeric" }, "UTC");

    const e = eastern(now);
    const start = C.net.hour * 60 + C.net.minute;
    const today = e.weekday === 0 && !(status.noNetDates || []).includes(e.day);
    const on = status.onAir !== false && today && e.minutes >= start && e.minutes < start + C.net.lengthMinutes;
    $("net").className = on ? "on" : "";
    $("net").textContent =
      status.onAir === false ? status.message || "Repeater off the air"
      : on ? "Net time: check in on 146.970"
      : today && e.minutes < start ? "Net tonight at 8:30 PM on 146.970"
      : "Sunday net, 8:30 PM on 146.970";
  };

  /* Day and night map */
  const greyline = () => {
    const now = new Date(), rad = Math.PI / 180;
    const n = now / 86400000 - 10957.5; // days since J2000
    const g = (357.528 + 0.9856003 * n) * rad;
    const L = (280.46 + 0.9856474 * n) * rad + (1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
    const tilt = 23.439 * rad;
    const dec = Math.asin(Math.sin(tilt) * Math.sin(L));
    const ra = Math.atan2(Math.cos(tilt) * Math.sin(L), Math.cos(L)) / rad;
    const gmst = 280.46062 + 360.98564737 * n;
    const sunLon = ((((ra - gmst) % 360) + 540) % 360) - 180;
    // The sun's height above the horizon is `alt` along this line; everything past it is darker
    const shade = (alt) => {
      const pts = [];
      for (let lon = -180; lon <= 180; lon += 2) {
        const h = (lon - sunLon) * rad;
        const a = Math.sin(dec), b = Math.cos(dec) * Math.cos(h), r = Math.hypot(a, b);
        const k = Math.sin(alt * rad) / r;
        const mid = Math.atan2(b, a);
        // solve sin(lat + mid) = k for the edge on the winter side
        let lat;
        if (Math.abs(k) >= 1) lat = dec > 0 ? -90 : 90;
        else {
          const s1 = (Math.asin(k) - mid) / rad, s2 = 180 - Math.asin(k) / rad - mid / rad;
          const wrap = (x) => ((((x + 180) % 360) + 360) % 360) - 180;
          const ok = [wrap(s1), wrap(s2)].filter((x) => Math.abs(x) <= 90);
          lat = ok.length ? (dec > 0 ? Math.min(...ok) : Math.max(...ok)) : dec > 0 ? -90 : 90;
        }
        pts.push(`${lon + 180} ${(90 - lat).toFixed(1)}`);
      }
      const edge = dec > 0 ? 180 : 0;
      return `M0 ${edge}L${pts.join("L")}L360 ${edge}Z`;
    };
    const x = C.lon + 180, y = 90 - C.lat;
    const svg = `<svg viewBox="0 5 360 163" role="img" aria-label="World map of day and night">
      <rect width="360" height="180" fill="#2f62b5"/><path d="${window.LAND}" fill="#8fc37e"/>
      ${[0, -6, -12].map((a) => `<path d="${shade(a)}" fill="#050824" fill-opacity=".38"/>`).join("")}
      <circle cx="${sunLon + 180}" cy="${90 - dec / rad}" r="4" fill="#ffd84d" stroke="#fff"/>
      <circle cx="${x}" cy="${y}" r="2.4" fill="#e5383f" stroke="#fff" stroke-width=".8"/>
      <text x="${x + 5}" y="${y + 2.5}" fill="#fff" font-size="8" font-weight="600" font-family="Inter,sans-serif" stroke="#0b1030" stroke-width="2" paint-order="stroke">Kingsport</text></svg>`;
    return new DOMParser().parseFromString(svg, "text/html").querySelector("svg");
  };

  /* Pictures that take turns */
  const zoom = $("zoom");
  const pictures = (id, set) => {
    const stage = $(id).querySelector(".stage"), tabs = $(id).querySelector(".tabs");
    let at = 0, held = 0, retry;
    const show = (i, tries = 0) => {
      at = i;
      clearTimeout(retry);
      const v = set.views[i];
      [...tabs.children].forEach((b, n) => b.setAttribute("aria-pressed", n === i));
      const frame = el("button", { className: "shot", type: "button", ariaLabel: `Enlarge ${v.name}` });
      frame.onclick = () => {
        zoom.querySelector("div").replaceChildren(frame.firstElementChild.cloneNode(true));
        zoom.showModal();
      };
      if (v.greyline) {
        frame.append(greyline());
        return stage.replaceChildren(frame);
      }
      // The changing number makes the browser fetch a fresh copy every five minutes
      const src = SAVED ? SAVED.images[v.src] : `${v.src}?t=${Math.floor(Date.now() / 300000)}${tries ? "-" + tries : ""}`;
      const img = el("img", { alt: `${v.name} ${id === "radar" ? "radar" : "map"}` });
      img.onload = () => at === i && stage.replaceChildren(frame);
      img.onerror = () => {
        if (at !== i) return;
        // NOAA replaces its pictures every minute or so, and one can be missing for a moment
        if (tries < 3) retry = setTimeout(() => show(i, tries + 1), 4000);
        else stage.replaceChildren(el("p", { className: "note", textContent: `The ${v.name} picture isn't loading right now.` }));
      };
      frame.append(img);
      img.src = src || "";
    };
    set.views.forEach((v, i) => {
      const b = el("button", { type: "button", textContent: v.name });
      b.onclick = () => { held = Date.now(); show(i); };
      tabs.append(b);
    });
    show(0);
    // Hands off for two minutes after someone picks one
    setInterval(() => { if (!zoom.open && Date.now() - held > 120000) show((at + 1) % set.views.length); }, set.seconds * 1000);
  };
  zoom.querySelector("button").onclick = () => zoom.close();
  zoom.onclick = (e) => e.target === zoom && zoom.close();

  /* Club videos */
  const video = () => {
    const stage = $("video").querySelector(".stage");
    if (SAVED) return SAVED.video(stage, el);
    const ids = C.videos.map((v) => v.id);
    const q = new URLSearchParams({ autoplay: 1, mute: 1, loop: 1, rel: 0, playsinline: 1, playlist: ids.slice(1).concat(ids[0]).join(",") });
    stage.replaceChildren(el("iframe", {
      src: `https://www.youtube-nocookie.com/embed/${ids[0]}?${q}`,
      title: "Talks from KARC meetings",
      allow: "autoplay; encrypted-media; fullscreen; picture-in-picture",
      referrerPolicy: "strict-origin-when-cross-origin",
    }));
  };

  /* Weather */
  let grid;
  const weather = async () => {
    if (!SAVED) grid ||= (await get("", `https://api.weather.gov/points/${C.lat},${C.lon}`)).properties;
    const [hourly, daily] = await Promise.all([get("hourly", grid?.forecastHourly), get("daily", grid?.forecast)]);
    const now = hourly.properties.periods[0];
    $("weather").replaceChildren(
      el("div", { className: "now" }, el("span", { className: "big", textContent: `${now.temperature}°` }),
        el("div", {}, el("div", { textContent: now.shortForecast }), el("small", { className: "note", textContent: `Wind ${now.windDirection} ${now.windSpeed}` }))),
      el("ul", {}, ...daily.properties.periods.slice(0, 3).map((p) =>
        el("li", {}, el("span", {}, p.name, el("small", { textContent: p.shortForecast })),
          el("b", { className: "nowrap", textContent: `${p.isDaytime ? "High" : "Low"} ${p.temperature}°` })))));
  };
  const alerts = async () => {
    const a = (await get("alerts", `https://api.weather.gov/alerts/active?point=${C.lat},${C.lon}`)).features;
    $("alert").hidden = !a.length;
    $("alert").textContent = [...new Set(a.map((x) => x.properties.event))].join(", ") + " for Kingsport. Details at weather.gov/mrx";
  };

  /* Bands */
  const bands = async () => {
    const x = new DOMParser().parseFromString(await get("solar", "/api/solar", "text"), "text/xml");
    const t = (n) => x.querySelector(n)?.textContent.trim() || "";
    if (!t("solarflux")) throw new Error("no solar data");
    const cond = (name, time) => {
      const v = [...x.querySelectorAll("calculatedconditions band")].find((b) => b.getAttribute("name") === name && b.getAttribute("time") === time)?.textContent.trim() || "?";
      return el("b", { className: v, textContent: v });
    };
    const names = [...new Set([...x.querySelectorAll("calculatedconditions band")].map((b) => b.getAttribute("name")))];
    const stat = (label, v) => el("div", {}, el("small", { textContent: label }), el("b", { textContent: v }));
    $("bands").replaceChildren(
      el("div", { className: "stats" }, stat("Flux", t("solarflux")), stat("Sunspots", t("sunspots")), stat("K", t("kindex")), stat("A", t("aindex"))),
      el("div", { className: "band th" }, el("span", { textContent: "Meters" }), el("span", { textContent: "Day" }), el("span", { textContent: "Night" })),
      ...names.map((n) => el("div", { className: "band" }, el("span", { textContent: n.replaceAll("m", "").replace("-", " to ") }), cond(n, "day"), cond(n, "night"))));
  };

  /* Members on the air */
  const spots = async () => {
    const seen = new Set();
    const rows = (await get("spots", "/api/spots")).filter((s) => !seen.has(s.callsign) && seen.add(s.callsign)).slice(0, 5);
    const ago = (t) => { const m = Math.max(0, Math.round((SAVED ? SAVED.at : Date.now()) / 60000 - t / 60)); return m < 60 ? `${m} min ago` : `${Math.round(m / 60)} hr ago`; };
    $("spots").replaceChildren(rows.length
      ? el("ul", {}, ...rows.map((s) => el("li", {},
          el("span", {}, el("b", { textContent: s.callsign }), el("small", { textContent: s.name || "" })),
          el("span", { className: "nowrap" }, [s.frequency ? s.frequency.toFixed(3) : s.band, s.mode?.toUpperCase()].filter(Boolean).join(" "), el("small", { textContent: ago(s.rx_at) })))))
      : el("p", { className: "note", textContent: "Nobody spotted in the last two days. Get on the air and you'll show up here." }));
  };

  /* Events. The site gives plain Eastern times with no zone, so read the digits as they are. */
  const events = async () => {
    const today = eastern().day;
    const rows = (await get("events", "/api/events")).events.filter((e) => (e.endDate || e.date).slice(0, 10) >= today).slice(0, 4);
    $("events").replaceChildren(rows.length ? el("ul", {}, ...rows.map((e) => {
      const [y, m, d, h, min] = e.date.split(/\D/).map(Number);
      const when = new Date(Date.UTC(y, m - 1, d, h || 0, min || 0));
      const f = (o) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...o }).format(when);
      return el("li", {},
        el("div", { className: "day" }, el("small", { textContent: f({ month: "short" }) }), el("b", { textContent: d })),
        el("div", {}, e.title, el("small", { textContent: f({ weekday: "long" }) + (h ? ", " + f({ hour: "numeric", minute: "2-digit" }) : "") })));
    })) : el("p", { className: "note", textContent: "Nothing on the calendar yet." }));
  };

  /* Repeaters, from the same list the website uses */
  const repeaters = async () => {
    const r = await get("repeaters", "/api/repeaters");
    status = r.status || status;
    tick();
    $("repeaters").replaceChildren(el("ul", {}, ...r.clubOnAir.map((x) => {
      const [, mhz, off] = x.frequency.match(/^([\d.]+) MHz \(([+-][\d.]+)/) || [, x.frequency, ""];
      const tone = x.frequency.match(/PL ([\d.]+)/)?.[1];
      return el("li", {},
        el("span", {}, el("span", { className: "freq", textContent: mhz }), el("small", { textContent: x.name.replace(/ \(.*/, "") })),
        x.onAir === false ? el("b", { className: "Poor", textContent: "Off the air" })
          : el("span", { className: "nowrap" }, off && `${off} MHz`, el("small", { textContent: tone ? `PL ${tone}` : /digital only/i.test(x.mode) ? "Digital only" : "No tone" })));
    }), el("li", {}, el("span", {}, "EchoLink"), el("b", { textContent: "W4TRC-R" }))));
  };

  /* Full screen, and keep the TV from going to sleep */
  const awake = () => navigator.wakeLock?.request("screen").catch(() => {});
  if (!document.fullscreenEnabled) $("full").hidden = true;
  $("full").onclick = () => { document.documentElement.requestFullscreen().catch(() => {}); awake(); };
  document.addEventListener("visibilitychange", () => { if (!document.hidden && document.fullscreenElement) awake(); });

  tick();
  setInterval(tick, 1000);
  pictures("radar", C.radar);
  pictures("maps", C.maps);
  video();
  every(15, "weather", "the National Weather Service", weather);
  every(2, "", "", alerts);
  every(60, "bands", "hamqsl.com", bands);
  every(1, "spots", "the spots board", spots);
  every(15, "events", "w4trc.org", events);
  every(15, "repeaters", "w4trc.org", repeaters);
  // Pick up new versions on a screen that is left on for days
  if (!SAVED) setTimeout(() => location.reload(), 12 * 3600000);
}
