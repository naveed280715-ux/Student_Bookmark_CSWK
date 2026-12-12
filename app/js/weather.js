// weather.js — live weather card using the free Open-Meteo API (no API key needed).
// Reads the city picker (#weatherCity), whose option values are "latitude,longitude",
// and writes the result into #weatherIcon and #weatherInfo in index.html.

// Wrapped in a function so these names don't clash with variables in script.js.
(function () {
  'use strict';

  const citySelect = document.getElementById('weatherCity');
  const iconEl = document.getElementById('weatherIcon');
  const infoEl = document.getElementById('weatherInfo');

  // Stop quietly if the weather card isn't on this page.
  if (!citySelect || !iconEl || !infoEl) return;

  // Open-Meteo returns a WMO weather code; this turns it into an emoji and words.
  // Codes: https://open-meteo.com/en/docs (see "WMO Weather interpretation codes").
  function describeWeather(code) {
    if (code === 0) return ['☀️', 'Clear sky'];
    if (code === 1) return ['🌤️', 'Mainly clear'];
    if (code === 2) return ['⛅', 'Partly cloudy'];
    if (code === 3) return ['☁️', 'Overcast'];
    if (code === 45 || code === 48) return ['🌫️', 'Fog'];
    if (code >= 51 && code <= 57) return ['🌦️', 'Drizzle'];
    if (code >= 61 && code <= 67) return ['🌧️', 'Rain'];
    if (code >= 71 && code <= 77) return ['❄️', 'Snow'];
    if (code >= 80 && code <= 82) return ['🌧️', 'Rain showers'];
    if (code === 85 || code === 86) return ['🌨️', 'Snow showers'];
    if (code >= 95) return ['⛈️', 'Thunderstorm'];
    return ['🌡️', 'Unknown conditions'];
  }

  // Lets us cancel an old request if the user changes city before it finishes,
  // so a slow reply for the previous city can't overwrite the new one.
  let controller = null;

  async function loadWeather() {
    const [lat, lon] = citySelect.value.split(',');
    const cityName = citySelect.options[citySelect.selectedIndex].text;

    if (controller) controller.abort();
    controller = new AbortController();

    infoEl.textContent = `Loading weather for ${cityName}…`;

    const url = 'https://api.open-meteo.com/v1/forecast'
      + `?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}`
      + '&current=temperature_2m,weather_code,wind_speed_10m'
      + '&timezone=auto';

    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      const current = data.current;
      const [icon, text] = describeWeather(current.weather_code);

      iconEl.textContent = icon;
      // textContent (not innerHTML) so nothing from the API is treated as HTML.
      infoEl.textContent = `${cityName}: ${text}, ${Math.round(current.temperature_2m)}°C, `
        + `wind ${Math.round(current.wind_speed_10m)} km/h.`;
    } catch (error) {
      if (error.name === 'AbortError') return; // replaced by a newer request
      console.error('Weather request failed:', error);
      iconEl.textContent = '⚠️';
      infoEl.textContent = 'Sorry, the weather is unavailable right now.';
    }
  }

  citySelect.addEventListener('change', loadWeather);
  loadWeather(); // show the default city (London) when the page opens
})();
