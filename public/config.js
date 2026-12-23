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

  // Club meeting talks on YouTube, newest first. They play muted, one after another.
  videos: [
    { id: "19TbfRUvbTM", title: "Introduction to DXing", by: "Seth Conkin, N4XTT" },
    { id: "ti1an-7ZDto", title: "A Visit to W1AW", by: "Larry Dale, KD4FTN" },
    { id: "2Qv1Ya6pKxo", title: "Introduction to Contesting", by: "Juan Lopez, AC6ZM" },
    { id: "eoQx-5Wct9Q", title: "The Dual-Band J-Pole", by: "Ed Fong, WB6IQN" },
    { id: "ZhplOagrLvw", title: "Wires-X", by: "Todd Malone, KE4CCB" },
    { id: "-SmDl4u3HLg", title: "Parks on the Air", by: "Rick Curtis, W4BXL" },
    { id: "uDz9J3FPX4k", title: "I'm Licensed, Now What?", by: "John Williams, KJ4ZFK" },
  ],

  // Sunday net, Eastern time. Skipped dates come from noNetDates in the website's repeater list.
  net: { hour: 20, minute: 30, lengthMinutes: 30 },
};
