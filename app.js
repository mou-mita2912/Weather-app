/**
 * =========================================
 * SKYCAST WEATHER APP - LOGIC ENGINE (JS)
 * =========================================
 * 
 * Welcome to the JavaScript file of SkyCast! 
 * This file handles all the interactive behaviors:
 * 1. Listening to user clicks and keystrokes.
 * 2. Fetching real-time weather from OpenWeatherMap API OR using beautiful local mock data.
 * 3. Saving & reading API keys from the user's browser storage (localStorage).
 * 4. Animating background gradients and SVGs dynamically.
 * 
 * Below, you'll find detailed step-by-step comments explaining every coding concept.
 */

// ==========================================
// 1. SELECTING DOM ELEMENTS (DOM Querying)
// ==========================================
// We use document.getElementById to grab references to HTML items. 
// Think of these as "handles" to manipulate our webpage.
const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const weatherInfo = document.getElementById('weather-info');
const loadingSpinner = document.getElementById('loading-spinner');
const errorCard = document.getElementById('error-card');
const errorTitle = document.getElementById('error-title');
const errorMessage = document.getElementById('error-message');

// API Settings elements
const settingsToggle = document.getElementById('settings-toggle');
const apiPanel = document.getElementById('api-panel');
const apiKeyInput = document.getElementById('api-key-input');
const saveApiBtn = document.getElementById('save-api-btn');
const clearApiBtn = document.getElementById('clear-api-btn');
const apiStatusBadge = document.getElementById('api-status-badge');

// Output elements inside the weather info card
const weatherCity = document.getElementById('weather-city');
const weatherDate = document.getElementById('weather-date');
const weatherIconContainer = document.getElementById('weather-icon-container');
const weatherTemp = document.getElementById('weather-temp');
const weatherCondition = document.getElementById('weather-condition');
const weatherFeelsLike = document.getElementById('weather-feels-like');
const weatherHumidity = document.getElementById('weather-humidity');
const weatherWind = document.getElementById('weather-wind');
const weatherPressure = document.getElementById('weather-pressure');

// ==========================================
// 2. MOCK WEATHER DATABASE (Local Data)
// ==========================================
// If a user doesn't have an API key, we supply high-quality dummy data.
// We map city names to weather objects. Note: We use lowercase keys for easy matching.
const mockWeatherDatabase = {
    "london": {
        name: "London",
        temp: 16,
        condition: "Rainy", // Rainy, Sunny, Cloudy, Snowy, Stormy
        feelsLike: 15,
        humidity: 82,
        windSpeed: 4.8,
        pressure: 1012
    },
    "tokyo": {
        name: "Tokyo",
        temp: 22,
        condition: "Sunny",
        feelsLike: 23,
        humidity: 55,
        windSpeed: 3.1,
        pressure: 1015
    },
    "new york": {
        name: "New York",
        temp: 19,
        condition: "Cloudy",
        feelsLike: 18,
        humidity: 68,
        windSpeed: 5.5,
        pressure: 1009
    },
    "sydney": {
        name: "Sydney",
        temp: 25,
        condition: "Sunny",
        feelsLike: 26,
        humidity: 48,
        windSpeed: 6.2,
        pressure: 1020
    },
    "cairo": {
        name: "Cairo",
        temp: 34,
        condition: "Sunny",
        feelsLike: 36,
        humidity: 30,
        windSpeed: 3.9,
        pressure: 1008
    },
    "paris": {
        name: "Paris",
        temp: 17,
        condition: "Cloudy",
        feelsLike: 16,
        humidity: 70,
        windSpeed: 2.8,
        pressure: 1014
    },
    "reykjavik": {
        name: "Reykjavik",
        temp: 2,
        condition: "Snowy",
        feelsLike: -3,
        humidity: 90,
        windSpeed: 8.5,
        pressure: 998
    }
};

// ==========================================
// 3. HELPER FUNCTIONS & ANIMATION
// ==========================================

/**
 * Returns a beautiful inline SVG string based on the weather condition.
 * Including SVGs directly in JS avoids requiring external assets or fonts.
 * @param {string} condition - The weather condition (e.g. Sunny, Cloudy, Rainy, Snowy, Stormy)
 */
function getWeatherIconSvg(condition) {
    // Standardize to lowercase for comparison
    const cond = condition.toLowerCase();

    if (cond.includes('sun') || cond.includes('clear')) {
        // SVG representation of a rotating golden Sun
        return `
            <svg class="weather-svg sunny" viewBox="0 0 24 24" width="90" height="90" stroke="#ffb100" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="5" fill="#ffeaa7"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
        `;
    } else if (cond.includes('cloud') || cond.includes('mist') || cond.includes('haze')) {
        // SVG representation of a floating Cloud
        return `
            <svg class="weather-svg cloudy" viewBox="0 0 24 24" width="90" height="90" stroke="#dfe6e9" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" fill="rgba(255,255,255,0.4)"></path>
            </svg>
        `;
    } else if (cond.includes('rain') || cond.includes('drizzle')) {
        // SVG representation of a cloud with falling raindrops
        return `
            <svg class="weather-svg rainy" viewBox="0 0 24 24" width="90" height="90" stroke="#74b9ff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="18" x2="12" y2="22"></line>
                <line x1="8" y1="17" x2="8" y2="21"></line>
                <line x1="16" y1="17" x2="16" y2="21"></line>
                <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" fill="rgba(255,255,255,0.2)"></path>
            </svg>
        `;
    } else if (cond.includes('snow') || cond.includes('cold')) {
        // SVG representation of a Snowflake
        return `
            <svg class="weather-svg snowy" viewBox="0 0 24 24" width="90" height="90" stroke="#74b9ff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <line x1="2" y1="12" x2="22" y2="12"></line>
                <line x1="12" y1="2" x2="12" y2="22"></line>
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
                <line x1="4.93" y1="19.07" x2="19.07" y2="4.93"></line>
            </svg>
        `;
    } else if (cond.includes('thunder') || cond.includes('storm')) {
        // SVG representation of Storm clouds with a lightning bolt
        return `
            <svg class="weather-svg stormy" viewBox="0 0 24 24" width="90" height="90" stroke="#ffeaa7" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 8.58" stroke="#dfe6e9" fill="rgba(255,255,255,0.2)"></path>
                <polyline points="13 11 9 17 12 17 11 23 16 15 13 15 13 11"></polyline>
            </svg>
        `;
    } else {
        // Default Cloud/Sun mix icon if condition doesn't match
        return `
            <svg class="weather-svg cloudy" viewBox="0 0 24 24" width="90" height="90" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M6.34 17.66l-1.41 1.41M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path>
            </svg>
        `;
    }
}

/**
 * Changes the background CSS gradient dynamically based on weather conditions.
 * @param {string} condition - The weather type description
 */
function updateAppTheme(condition) {
    const cond = condition.toLowerCase();
    
    // Clear out any old background theme classes first
    document.body.className = '';
    
    // Apply class names that correspond to our stylesheet gradients
    if (cond.includes('sun') || cond.includes('clear')) {
        document.body.classList.add('theme-sunny');
    } else if (cond.includes('cloud') || cond.includes('mist') || cond.includes('haze')) {
        document.body.classList.add('theme-cloudy');
    } else if (cond.includes('rain') || cond.includes('drizzle')) {
        document.body.classList.add('theme-rainy');
    } else if (cond.includes('snow') || cond.includes('cold')) {
        document.body.classList.add('theme-snowy');
    } else if (cond.includes('thunder') || cond.includes('storm')) {
        document.body.classList.add('theme-stormy');
    } else {
        document.body.classList.add('theme-default');
    }
}

/**
 * Utility function to get a formatted date string for today's date.
 */
function getTodayDateString() {
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(new Date());
}

/**
 * Pseudo-random generator to generate consistent weather reports for any 
 * custom input city name when running in offline Demo Mode.
 * This makes testing fun and ensures any searched city works logically.
 * @param {string} cityName - The typed city search query
 */
function generateDynamicMockData(cityName) {
    // Simple hashing algorithm based on letters of the city name
    let hash = 0;
    for (let i = 0; i < cityName.length; i++) {
        hash = cityName.charCodeAt(i) + ((hash << 5) - hash);
    }
    hash = Math.abs(hash);

    // Array of possible weather conditions
    const conditions = ["Sunny", "Cloudy", "Rainy", "Snowy", "Stormy"];
    const selectedCondition = conditions[hash % conditions.length];

    // Generate numeric values using simple remainder offsets
    // Temp: between -2 and +33 degrees Celsius
    const temp = -2 + (hash % 36); 
    
    // Humidity: between 30% and 95%
    const humidity = 30 + (hash % 66);
    
    // Wind Speed: between 1.0 m/s and 12.0 m/s
    const windSpeed = parseFloat((1.0 + ((hash % 110) / 10)).toFixed(1));
    
    // Pressure: between 995 hPa and 1025 hPa
    const pressure = 995 + (hash % 31);
    
    // Calculate Feels Like temp based on temperature
    let feelsLike = temp;
    if (selectedCondition === "Sunny") feelsLike += 2;
    if (selectedCondition === "Rainy" || selectedCondition === "Stormy") feelsLike -= 1;
    if (selectedCondition === "Snowy") feelsLike -= 3;

    // Return structured report formatting
    return {
        name: cityName.charAt(0).toUpperCase() + cityName.slice(1),
        temp: temp,
        condition: selectedCondition,
        feelsLike: feelsLike,
        humidity: humidity,
        windSpeed: windSpeed,
        pressure: pressure
    };
}

// ==========================================
// 4. RENDERING DATA TO THE UI
// ==========================================

/**
 * Takes a weather data object and populates the HTML content.
 * @param {object} data - Structured weather data details
 */
function renderWeatherData(data) {
    // Hide loading & error states
    loadingSpinner.classList.add('hidden');
    errorCard.classList.add('hidden');
    
    // Populate simple texts
    weatherCity.textContent = data.name;
    weatherDate.textContent = getTodayDateString();
    weatherTemp.textContent = Math.round(data.temp);
    weatherCondition.textContent = data.condition;
    
    // Populate details subgrid
    weatherFeelsLike.textContent = `${Math.round(data.feelsLike)}°C`;
    weatherHumidity.textContent = `${data.humidity}%`;
    weatherWind.textContent = `${data.windSpeed} m/s`;
    weatherPressure.textContent = `${data.pressure} hPa`;
    
    // Dynamically insert SVG weather graphic
    weatherIconContainer.innerHTML = getWeatherIconSvg(data.condition);
    
    // Transition background colors
    updateAppTheme(data.condition);
    
    // Make the main weather container visible
    weatherInfo.classList.remove('hidden');
}

// ==========================================
// 5. CORE CONTROLLER: RETRIEVING THE WEATHER
// ==========================================

/**
 * Controller function that checks config mode and executes search.
 * @param {string} city - Searched city string
 */
async function fetchWeather(city) {
    const cleanCityName = city.trim();
    if (!cleanCityName) return;

    // Reset UI state before starting search
    weatherInfo.classList.add('hidden');
    errorCard.classList.add('hidden');
    loadingSpinner.classList.remove('hidden');

    // Retrieve API key if stored in localStorage
    const apiKey = localStorage.getItem('skycast_api_key');

    // Check configuration mode
    if (!apiKey) {
        // --- DEMO MODE (Local Mock Engine) ---
        // Artificially wait 600ms to simulate network latency for beginner learning experience
        setTimeout(() => {
            const queryLower = cleanCityName.toLowerCase();
            
            // Check if city is specifically blacklisted for testing error states
            if (queryLower === 'atlantis' || cleanCityName.length < 3) {
                showError("Location Not Found", "Demo Mode: City name is too short, or specifically 'Atlantis' which is unavailable. Try searching 'New York' or 'Tokyo'!");
                return;
            }

            // Look up in static database first, otherwise generate pseudo-randomly
            let weatherData;
            if (mockWeatherDatabase[queryLower]) {
                weatherData = mockWeatherDatabase[queryLower];
            } else {
                weatherData = generateDynamicMockData(cleanCityName);
            }

            // Render mock results
            renderWeatherData(weatherData);
        }, 600);
        
    } else {
        // --- LIVE MODE (OpenWeatherMap API Fetch request) ---
        // API URL format using Units=metric for Celsius degrees
        const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cleanCityName)}&units=metric&appid=${apiKey}`;
        
        try {
            // Initiate the HTTP GET call
            const response = await fetch(apiUrl);
            
            // Convert binary stream data to standard JavaScript JSON object
            const data = await response.json();
            
            // Handle HTTP status errors (e.g. 404 City Not Found)
            if (!response.ok) {
                if (response.status === 404) {
                    showError("City Not Found", `We couldn't locate "${cleanCityName}". Please verify the spelling and try again.`);
                } else if (response.status === 401) {
                    showError("Invalid API Key", "Your OpenWeatherMap API key seems invalid. Please clear it in Settings and verify.");
                } else {
                    showError("Error Fetching Data", `Something went wrong: ${data.message || 'unknown error'}`);
                }
                return;
            }
            
            // Transform OpenWeatherMap response format to match app structure
            const transformedData = {
                name: data.name,
                temp: data.main.temp,
                condition: data.weather[0].main, // E.g. Clouds, Clear, Rain, Snow
                feelsLike: data.main.feels_like,
                humidity: data.main.humidity,
                windSpeed: data.wind.speed,
                pressure: data.main.pressure
            };
            
            // Render live result parameters
            renderWeatherData(transformedData);
            
        } catch (error) {
            // Catch actual physical connection errors (e.g. internet offline)
            console.error("Network Error: ", error);
            showError("Network Connection Error", "Unable to establish contact with weather services. Please check your internet connection.");
        }
    }
}

/**
 * Display the Error notification card with custom title and messages.
 */
function showError(title, message) {
    loadingSpinner.classList.add('hidden');
    weatherInfo.classList.add('hidden');
    
    errorTitle.textContent = title;
    errorMessage.textContent = message;
    errorCard.classList.remove('hidden');
}

// ==========================================
// 6. INITIALIZING & BINDING EVENT LISTENERS
// ==========================================

// Handle Form Submission Event
searchForm.addEventListener('submit', (event) => {
    // preventDefault blocks default browser actions (reloading page when form is submitted)
    event.preventDefault();
    const cityQuery = cityInput.value;
    fetchWeather(cityQuery);
});

// Settings Drawer Toggle
settingsToggle.addEventListener('click', () => {
    apiPanel.classList.toggle('hidden');
});

// Save API Key Event
saveApiBtn.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    if (key) {
        // Save key inside localStorage (persists even after browser closing!)
        localStorage.setItem('skycast_api_key', key);
        apiKeyInput.value = ''; // Reset input text
        apiPanel.classList.add('hidden'); // Close Settings drawer
        updateApiStatusUI(); // Refresh state badge
        
        // Refresh weather info using the saved key for the current city
        const currentCity = weatherCity.textContent || "London";
        fetchWeather(currentCity);
    }
});

// Clear API Key Event
clearApiBtn.addEventListener('click', () => {
    // Delete item from localStorage
    localStorage.removeItem('skycast_api_key');
    updateApiStatusUI(); // Refresh UI badge
    
    // Refresh weather info back to Demo Mode data
    const currentCity = weatherCity.textContent || "London";
    fetchWeather(currentCity);
});

/**
 * Checks if API key is stored and updates the badge indicator states.
 */
function updateApiStatusUI() {
    const savedKey = localStorage.getItem('skycast_api_key');
    
    if (savedKey) {
        apiStatusBadge.textContent = "Live Mode (Active Key)";
        apiStatusBadge.className = "badge badge-live";
        clearApiBtn.classList.remove('hidden');
    } else {
        apiStatusBadge.textContent = "Demo Mode (Mock Data)";
        apiStatusBadge.className = "badge badge-demo";
        clearApiBtn.classList.add('hidden');
    }
}

// ==========================================
// 7. INITIAL STARTUP PROCESS
// ==========================================
// This code executes immediately when the file loads.
function initializeApp() {
    // 1. Sync badge indicators with storage
    updateApiStatusUI();
    
    // 2. Fetch standard default city to populate beautiful initial landing card
    fetchWeather("London");
}

// Fire initialization!
initializeApp();
