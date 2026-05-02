const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const loader = document.getElementById("loader");
const content = document.getElementById("weather-content");
const errorMsg = document.getElementById("error-msg");
const currentCard = document.getElementById("currentCard");
const forecastContainer = document.getElementById("forecast");

window.onload = () => {
    const lastCity = localStorage.getItem("lastCity");
    if (lastCity) {
        cityInput.value = lastCity;
        fetchWeather(lastCity);
    }
};

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city) fetchWeather(city);
});

cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        const city = cityInput.value.trim();
        if (city) fetchWeather(city);
    }
});

async function fetchWeather(city) {
    loader.classList.remove("hidden");
    content.classList.add("hidden");
    errorMsg.classList.add("hidden");
    errorMsg.innerText = "";

    try {
        const configRes = await fetch("config.php");
        if (!configRes.ok) throw new Error("Could not load API configuration.");
        const config = await configRes.json();

        const geoRes = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)},BD&units=metric&appid=${config.key}`
        );
        if (!geoRes.ok) throw new Error("District not found in Bangladesh.");
        const currentData = await geoRes.json();

        const { lat, lon } = currentData.coord;
        const foreRes = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${config.key}`
        );
        if (!foreRes.ok) throw new Error("Forecast data could not be loaded.");
        const foreData = await foreRes.json();

        displayWeather(currentData, foreData);
        updateBackground(currentData.weather[0].main);
        localStorage.setItem("lastCity", currentData.name);
    } catch (err) {
        errorMsg.innerText = err.message || "Something went wrong.";
        errorMsg.classList.remove("hidden");
    } finally {
        loader.classList.add("hidden");
    }
}

function displayWeather(curr, fore) {
    content.classList.remove("hidden");

    currentCard.innerHTML = `
        <img src="https://openweathermap.org/img/wn/${curr.weather[0].icon}@2x.png" alt="Weather icon">
        <h2>${curr.name}</h2>
        <h1>🌡 ${Math.round(curr.main.temp)}°C</h1>
        <p>🌤 ${curr.weather[0].main}</p>
        <p><span class="stat-icon">🤒</span>Feels like: ${Math.round(curr.main.feels_like)}°C</p>
        <div class="stats-grid">
            <span class="stat-item"><span class="stat-icon">💧</span>Humidity: ${curr.main.humidity}%</span>
            <span class="stat-item"><span class="stat-icon">🌬</span>Wind: ${curr.wind.speed} m/s</span>
            <span class="stat-item"><span class="stat-icon">🧭</span>Pressure: ${curr.main.pressure} hPa</span>
            <span class="stat-item"><span class="stat-icon">☁</span>Cloud: ${curr.clouds.all}%</span>
        </div>
    `;

    const uniqueDays = [];
    const seen = new Set();
    for (const item of fore.list) {
        const dateKey = new Date(item.dt * 1000).toDateString();
        if (!seen.has(dateKey)) {
            seen.add(dateKey);
            uniqueDays.push(item);
        }
        if (uniqueDays.length === 7) break;
    }

    const forecastHTML = uniqueDays
        .map((day) => {
            const weekday = new Date(day.dt * 1000).toLocaleDateString("en", {
                weekday: "short"
            });
            return `
                <div class="forecast-card">
                    <p>${weekday}</p>
                    <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="Forecast icon">
                    <p><strong>${Math.round(day.main.temp)}°C</strong></p>
                </div>
            `;
        })
        .join("");

    forecastContainer.innerHTML = forecastHTML;
}

function updateBackground(status) {
    document.body.className = "";
    if (status.includes("Rain")) document.body.classList.add("rainy");
    else if (status.includes("Clear")) document.body.classList.add("sunny");
    else document.body.classList.add("cloudy");
}
