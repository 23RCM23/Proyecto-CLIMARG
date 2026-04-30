const cityInput = document.getElementById('cityInput');
const getWeatherBtn = document.getElementById('getWeatherBtn');
const weatherInfoDiv = document.getElementById('weatherInfo');
const errorMessageDiv = document.getElementById('errorMessage');
const suggestionsList = document.getElementById('suggestions');

const apiKey = '6106d55d1d6137b6f01a702927844c68';
const unsplashKey = 'pI1Qg_ddxlCwTleGe-Rz31TeM73MP11MUvEsUCuIvmk'; // <-- pon tu API key de Unsplash

// ======================= AUTOCOMPLETADO =======================
cityInput.addEventListener('input', () => {
    const query = cityInput.value.trim();
    suggestionsList.innerHTML = '';

    if (query.length < 2) return;

    fetch(`https://wft-geo-db.p.rapidapi.com/v1/geo/cities?namePrefix=${query}&limit=5`, {
        headers: {
            'X-RapidAPI-Key': 'http://api.openweathermap.org/geo/1.0/direct?q={city name},{state code},{country code}&limit={limit}&appid={API key}',
            'X-RapidAPI-Host': 'wft-geo-db.p.rapidapi.com'
        }
    })
        .then(res => res.json())
        .then(data => {
            data.data.forEach(city => {
                const li = document.createElement('li');
                li.textContent = `${city.city}, ${city.country}`;
                li.addEventListener('click', () => {
                    cityInput.value = city.city;
                    suggestionsList.innerHTML = '';
                });
                suggestionsList.appendChild(li);
            });
        })
        .catch(err => console.error('Error autocompletado:', err));
});

// ======================= CLIMA =======================
getWeatherBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();

    if (city === '') {
        errorMessageDiv.textContent = 'Por favor, ingresa el nombre de una ciudad.';
        weatherInfoDiv.innerHTML = '';
        weatherInfoDiv.classList.remove('show');
        return;
    }

    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=es`;

    fetch(apiUrl)
        .then(response => {
            if (!response.ok) throw new Error('Ciudad no encontrada.');
            return response.json();
        })
        .then(data => {
            displayWeather(data);
            changeBackground(data.weather[0].main);
            loadCityImage(city);
        })
        .catch(error => {
            errorMessageDiv.textContent = `Error: ${error.message}`;
            weatherInfoDiv.innerHTML = '';
            weatherInfoDiv.classList.remove('show');
        });
});

// ======================= MOSTRAR CLIMA =======================
function displayWeather(data) {
    errorMessageDiv.textContent = '';

    const cityName = data.name;
    const temperature = data.main.temp;
    const humidity = data.main.humidity;
    const windSpeed = data.wind.speed;
    const description = data.weather[0].description;
    const iconCode = data.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

    const weatherHTML = `
        <h2>Clima en ${cityName}</h2>
        <img src="${iconUrl}" alt="Ícono del clima" id="weatherIcon">
        <div class="weather-details">
            <div class="weather-card">
                <strong>Temperatura</strong>
                ${temperature.toFixed(1)}°C
            </div>
            <div class="weather-card">
                <strong>Descripción</strong>
                ${description}
            </div>
            <div class="weather-card">
                <strong>Humedad</strong>
                ${humidity}%
            </div>
            <div class="weather-card">
                <strong>Viento</strong>
                ${windSpeed} m/s
            </div>
        </div>
    `;

    weatherInfoDiv.innerHTML = weatherHTML;
    weatherInfoDiv.classList.add('show');
}


// ======================= CAMBIO DE FONDO =======================
function changeBackground(weatherMain) {
    document.body.className = ''; // limpia clases anteriores

    switch (weatherMain.toLowerCase()) {
        case 'clear':
            document.body.classList.add('sunny');
            break;
        case 'clouds':
            document.body.classList.add('cloudy');
            break;
        case 'rain':
        case 'drizzle':
            document.body.classList.add('rainy');
            break;
        case 'snow':
            document.body.classList.add('snowy');
            break;
        default:
            document.body.classList.add('default-weather');
    }
}

// ======================= IMAGEN DE LA CIUDAD =======================
function loadCityImage(city) {
    fetch(`https://api.unsplash.com/search/photos?query=${city}&client_id=${unsplashKey}&orientation=landscape`)
        .then(res => res.json())
        .then(data => {
            if (data.results.length > 0) {
                const imageUrl = data.results[0].urls.full;
                document.body.style.backgroundImage = `url(${imageUrl})`;
            }
        })
        .catch(err => console.error('Error Unsplash:', err));
}

