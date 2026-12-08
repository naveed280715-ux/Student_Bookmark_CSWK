// Live weather from Open-Meteo (free, no API key needed).
// The city comes from the #weatherCity dropdown in index.html.

const weatherInfo = document.getElementById("weatherInfo");
const weatherIcon = document.getElementById("weatherIcon");
const cityPicker = document.getElementById("weatherCity");

// Open-Meteo uses numeric "weather codes". This turns each one into
// an emoji icon and a description we can show the user.
const weatherTypes = {
  0:  { icon: "☀️", text: "Clear sky" },
  1:  { icon: "🌤️", text: "Mainly clear" },
  2:  { icon: "⛅", text: "Partly cloudy" },
  3:  { icon: "☁️", text: "Overcast" },
  45: { icon: "🌫️", text: "Fog" },
  48: { icon: "🌫️", text: "Freezing fog" },
  51: { icon: "🌦️", text: "Light drizzle" },
  53: { icon: "🌦️", text: "Drizzle" },
  55: { icon: "🌦️", text: "Heavy drizzle" },
  61: { icon: "🌧️", text: "Light rain" },
  63: { icon: "🌧️", text: "Rain" },
  65: { icon: "🌧️", text: "Heavy rain" },
  71: { icon: "❄️", text: "Light snow" },
  73: { icon: "❄️", text: "Snow" },
  75: { icon: "❄️", text: "Heavy snow" },
  80: { icon: "🌧️", text: "Rain showers" },
  81: { icon: "🌧️", text: "Rain showers" },
  82: { icon: "🌧️", text: "Heavy showers" },
  95: { icon: "⛈️", text: "Thunderstorm" },
  96: { icon: "⛈️", text: "Thunderstorm with hail" },
  99: { icon: "⛈️", text: "Thunderstorm with hail" }
};

async function loadWeather() {
  // The dropdown value is "51.51,-0.13" — split it into the two numbers the API needs
  const coords = cityPicker.value.split(",");
  const latitude = coords[0];
  const longitude = coords[1];
  const cityName = cityPicker.options[cityPicker.selectedIndex].text;

  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=" + latitude +
      "&longitude=" + longitude +
      "&current=temperature_2m,weather_code,wind_speed_10m"
    );
    const data = await response.json();
    const now = data.current;
    const weather = weatherTypes[now.weather_code] ||
      { icon: "🌍", text: "Mixed conditions" };
    weatherIcon.textContent = weather.icon;
    weatherInfo.textContent =
      cityName + ": " + weather.text + ", " + Math.round(now.temperature_2m) +
      "°C, wind " + Math.round(now.wind_speed_10m) + " km/h";
  } catch (error) {
    // If the API is unreachable, show a friendly message instead of breaking
    weatherIcon.textContent = "🌍";
    weatherInfo.textContent = "Weather unavailable right now.";
  }
}

// Load the weather for the city that starts selected
loadWeather();

// Reload when the user picks a different city
cityPicker.addEventListener("change", loadWeather);
