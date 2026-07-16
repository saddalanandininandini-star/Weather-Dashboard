const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

const form = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const apiKeyInput = document.getElementById('api-key-input');
const statusMessage = document.getElementById('status-message');
const weatherCard = document.getElementById('weather-card');
const cityName = document.getElementById('city-name');
const dateLabel = document.getElementById('date-label');
const temperature = document.getElementById('temperature');
const condition = document.getElementById('condition');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const feelsLike = document.getElementById('feels-like');
const pressure = document.getElementById('pressure');
const weatherIcon = document.getElementById('weather-icon');

function setStatus(message, type = '') {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`.trim();
}

function setLoading(isLoading) {
  if (isLoading) {
    setStatus('Fetching current weather...', 'loading');
    weatherCard.style.opacity = '0.85';
    return;
  }

  weatherCard.style.opacity = '1';
}

function formatDate() {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function renderWeather(data) {
  const weather = data.weather?.[0] || {};
  const main = data.main || {};
  const windData = data.wind || {};

  cityName.textContent = `${data.name}, ${data.sys?.country || ''}`.trim();
  dateLabel.textContent = formatDate();
  temperature.textContent = `${Math.round(main.temp)}°C`;
  condition.textContent = weather.description?.toUpperCase() || 'No data';
  humidity.textContent = `${main.humidity ?? '--'}%`;
  wind.textContent = `${Math.round((windData.speed || 0) * 3.6)} km/h`;
  feelsLike.textContent = `${Math.round(main.feels_like)}°C`;
  pressure.textContent = `${main.pressure ?? '--'} hPa`;

  if (weather.icon) {
    weatherIcon.src = `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;
    weatherIcon.alt = weather.description || 'Weather icon';
  } else {
    weatherIcon.src = '';
    weatherIcon.alt = 'No weather icon';
  }
}

async function fetchWeather(city) {
  const trimmedCity = city.trim();
  const apiKey = apiKeyInput.value.trim();

  if (!trimmedCity) {
    setStatus('Please enter a city name.', 'error');
    return;
  }

  if (!apiKey) {
    setStatus('Please enter your OpenWeatherMap API key.', 'error');
    return;
  }

  setLoading(true);

  try {
    const response = await fetch(`${BASE_URL}?q=${encodeURIComponent(trimmedCity)}&appid=${apiKey}&units=metric`);

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      const message = errorData?.message || 'City not found. Please try another name.';
      throw new Error(message);
    }

    const data = await response.json();
    renderWeather(data);
    setStatus(`Showing live weather for ${data.name}.`, '');
  } catch (error) {
    if (error instanceof TypeError) {
      setStatus('Network error. Please check your connection and try again.', 'error');
    } else {
      setStatus(error.message || 'Something went wrong. Please try again.', 'error');
    }
  } finally {
    setLoading(false);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  fetchWeather(cityInput.value);
});

setStatus('Enter your API key and a city name to load live weather.', '');
