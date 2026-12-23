// Everything the club is likely to change lives here.
window.KARC = {
  // Kingsport, for the forecast, weather alerts and the dot on the map
  lat: 36.5484,
  lon: -82.5618,

  // Each group of pictures takes turns. seconds = how long each one stays up.
  radar: {
    seconds: 30,
    views: [
      { name: "Tri-Cities", src: "https://radar.weather.gov/ridge/standard/KMRX_loop.gif" },
      { name: "Southeast", src: "https://radar.weather.gov/ridge/standard/SOUTHEAST_loop.gif" },
      { name: "US", src: "https://radar.weather.gov/ridge/standard/CONUS_loop.gif" },
    ],
  },
  maps: {
    seconds: 30,
    views: [
      { name: "Day and night", greyline: true },
      { name: "HF absorption", src: "https://services.swpc.noaa.gov/images/animations/d-rap/global/latest.png" },
      { name: "Aurora", src: "https://services.swpc.noaa.gov/images/animations/ovation/north/latest.jpg" },
    ],
  },

  sun: {
    seconds: 30,
    views: [
      { name: "Sun now", src: "https://services.swpc.noaa.gov/images/animations/suvi/primary/195/latest.png" },
      { name: "Sunspots", src: "https://services.swpc.noaa.gov/images/animations/sdo-hmii/latest.jpg" },
      { name: "Last 3 days", src: "https://services.swpc.noaa.gov/images/swx-overview-large.gif" },
    ],
  },

  // Sunday net, Eastern time. Skipped dates come from noNetDates in the website's repeater list.
  net: { hour: 20, minute: 30, lengthMinutes: 30 },
};
