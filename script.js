// WARNING: For production, do NOT expose your API key in client-side code.
// Use a server-side proxy or environment variables to keep the key secret.
const apiKey = "6f6dadd4c861d04f26a671592db1024f"; // 🔑 Replace with your OpenWeatherMap API key

const searchBtn = document.getElementById("search-btn");
const cityInput = document.getElementById("city-input");
const weatherDiv = document.getElementById("weather");

searchBtn.addEventListener("click", getWeather);

async function getWeather() {
  const city = cityInput.value.trim();
  if (city === "") {
    weatherDiv.innerHTML = "<p class='error'>Please enter a city name.</p>";
    return;
  }

  // URL-encode the city to support spaces and special characters (e.g., "New York")
  const encodedCity = encodeURIComponent(city);
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&appid=${apiKey}&units=metric`;

  // Show a brief loading message
  weatherDiv.innerHTML = `<p class='loading'>Loading weather for ${city}…</p>`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      // Attempt to read message from the API body (OpenWeatherMap returns JSON { message })
      let apiMessage = null;
      try {
        const errBody = await response.json();
        apiMessage = errBody && errBody.message ? errBody.message : null;
      } catch (e) {
        // ignore parse errors
      }

      if (response.status === 401) {
        // Unauthorized - invalid or restricted API key. Prefer the API message if present.
        const msg = apiMessage || 'Unauthorized (401): invalid API key. Check your appid and account status.';
        throw new Error(msg);
      }

      if (response.status === 404) {
        // Not Found - typically city not found. Use API-provided message if available.
        const msg = apiMessage || 'City not found (404). Please check the city name.';
        throw new Error(msg);
      }

      // Generic HTTP error; include API message if available
      const statusText = response.statusText || '';
      throw new Error(`${response.status} ${statusText}${apiMessage ? ' - ' + apiMessage : ''}`);
    }

    const data = await response.json();
    displayWeather(data);
  } catch (error) {
    // Show a friendly message in the UI and log the full error for debugging.
    weatherDiv.innerHTML = `<p class='error'>${error.message}</p>`;
    // Avoid logging the raw URL with the API key; mask it if logging is needed.
    const maskedUrl = url.replace(apiKey, '***API_KEY***');
    console.error('Weather fetch failed:', error.message, maskedUrl, error);
  }
}

function displayWeather(data) {
  const { name } = data;
  const { icon, description } = data.weather[0];
  const { temp, humidity } = data.main;

  weatherDiv.innerHTML = `
    <h2>${name}</h2>
    <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="weather icon">
    <p><strong>${temp.toFixed(1)}°C</strong></p>
    <p>${description}</p>
    <p>Humidity: ${humidity}%</p>
  `;
}
