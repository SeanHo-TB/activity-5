// API Widget Builder - Discovery Challenge
// Explore component-based architecture and dynamic UI generation
// LEARNING GOAL: Understanding modular programming and reusable components
// CONCEPT: State management in complex web applications

// Widget State Management - Study these patterns
// CONCEPT: Global State Variables
// LEARNING: These variables track the application's current state
// DEBUGGING TIP: Use console.log() to inspect these variables when debugging
// Think about: Why do we need to track state in web applications?
let activeWidget = null;      // Which widget is currently being configured
let widgetConfig = {};        // Current widget's configuration settings
let dashboardWidgets = [];    // Array of widgets added to the dashboard
let autoRefreshIntervals = new Map(); // Tracks automatic refresh timers

const WIDGET_ICONS = {
    weather: '🌤️',
    pokemon: '🔴',
    space: '🚀',
    quotes: '💭'
};

// API Keys and Configurations
const API_CONFIGS = {
    weather: {
        apiKey: 'demo_key', // Replace with actual OpenWeatherMap key
        baseUrl: 'https://api.openweathermap.org/data/2.5/weather'
    },
    pokemon: {
        baseUrl: 'https://pokeapi.co/api/v2/pokemon'
    },
    space: {
        apiKey: 'DEMO_KEY', // Replace with actual NASA key
        baseUrl: 'https://api.nasa.gov'
    },
    quotes: {
        baseUrl: 'https://quotable.io/random'
    }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', function () {
    initializeCodeTabs();

    // Load saved dashboard
    const savedDashboard = localStorage.getItem('dashboard_widgets');
    if (savedDashboard) {
        dashboardWidgets = JSON.parse(savedDashboard);
        renderDashboard();
        document.getElementById('dashboard').style.display = 'block';
    } else {
        loadSampleWidgets();
    }
});

// Code Tab Management
function initializeCodeTabs() {
    const tabButtons = document.querySelectorAll('.code-tab');
    const tabPanels = document.querySelectorAll('.code-panel');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.dataset.tab;

            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanels.forEach(panel => panel.classList.remove('active'));

            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });
}

// Widget Loading
// CONCEPT: Dynamic Component Loading
// LEARNING GOAL: Understanding how to load and initialize different UI components
async function loadWidget(widgetType) {
    // CONCEPT: State Management
    // LEARNING: Track which widget is currently active
    activeWidget = widgetType;

    // Load configuration from localStorage or use defaults
    const savedConfig = localStorage.getItem(`widget_config_${widgetType}`);
    if (savedConfig) {
        widgetConfig = JSON.parse(savedConfig);
    } else {
        widgetConfig = {
            title: getWidgetTitle(widgetType),
            refreshInterval: 0
        };
    }

    // CONCEPT: DOM Manipulation
    // LEARNING: Programmatically show/hide UI elements
    // DEBUGGING TIP: Check if elements exist before manipulating them
    document.getElementById('widgetContainer').style.display = 'block';
    document.getElementById('widgetTitle').textContent = widgetConfig.title || getWidgetTitle(widgetType);

    // CONCEPT: Template System
    // LEARNING: Reusing HTML templates for different widget types
    // HINT: Templates are hidden HTML that we clone and modify
    // WATCH OUT: Make sure template selectors match your HTML
    const template = document.querySelector(`.widget-template[data-widget="${widgetType}"]`);
    const widgetContent = document.getElementById('widgetContent');

    if (template) {
        // CONCEPT: Dynamic HTML Generation
        // LEARNING: Copy template content into the active widget area
        widgetContent.innerHTML = template.innerHTML;

        // Apply saved config values to template inputs if they exist
        applyConfigToInputs();

        // CONCEPT: Asynchronous Initialization
        // LEARNING: Some widgets need to fetch data before they're ready
        // DEBUGGING TIP: Watch the Network tab to see API calls
        await initializeWidget(widgetType);

        // Setup auto-refresh if configured
        setupAutoRefreshFromConfig();
    }

    // CONCEPT: User Experience
    // LEARNING: Smooth scrolling provides better user experience
    // UX PRINCIPLE: Guide users' attention to new content
    document.getElementById('widgetContainer').scrollIntoView({ behavior: 'smooth' });
}

function getWidgetTitle(widgetType) {
    const titles = {
        weather: '🌤️ Weather Dashboard',
        pokemon: '🔴 Pokemon Explorer',
        space: '🚀 NASA Space Explorer',
        quotes: '💭 Daily Inspiration'
    };
    return titles[widgetType] || 'Widget';
}

// Widget Initialization
// TODO 1: Basic Widget Initialization (Easy)
// LEARNING GOAL: Understanding how to initialize different widget types
// SUCCESS CRITERIA:
//   - Switch statement correctly identifies widget type
//   - Default data is loaded for each widget (Weather: London, Pokemon: Pikachu)
//   - Error handling catches and displays initialization failures
// DEBUGGING TIP: Check browser console for initialization errors
// HINT: Use the helper functions already provided (loadWeatherData, loadPokemonData, etc.)
async function initializeWidget(widgetType) {
    try {
        switch (widgetType) {
            case 'weather':
                const city = widgetConfig.defaultCity || 'London';
                await loadWeatherData(city);
                break;
            case 'pokemon':
                const pokemon = widgetConfig.defaultPokemon || 'pikachu';
                await loadPokemonData(pokemon);
                break;
            case 'space':
                await loadSpaceData('apod');
                break;
            case 'quotes':
                await loadQuoteData();
                break;
        }
    } catch (error) {
        console.error(`Error initializing ${widgetType} widget:`, error);
        showWidgetError(error.message);
    }
}

// Weather Widget Functions
async function updateWeather() {
    const city = document.getElementById('weatherCity').value.trim();
    if (!city) {
        alert('Please enter a city name');
        return;
    }

    await loadWeatherData(city);
}

async function loadWeatherData(city, targetDisplayId = 'weatherDisplay', customConfig = null) {
    const display = document.getElementById(targetDisplayId);
    if (!display) return;

    display.innerHTML = '<div class="loading">Loading weather data...</div>';

    try {
        // CONCEPT: API Simulation vs Production
        // LEARNING: Use mock data during development, real APIs in production
        // DEBUGGING TIP: Simulation lets you test without API keys or rate limits
        // WATCH OUT: Remember to replace simulated data with real API calls
        // For demo purposes, we'll simulate weather data
        // In production, use actual OpenWeatherMap API
        const weatherData = await simulateWeatherAPI(city);

        // CONCEPT: User Preference Handling
        // LEARNING: Respect user choices for units, themes, etc.
        // DEBUGGING TIP: Check what radio button is actually selected
        const configToUse = customConfig || widgetConfig;
        const units = configToUse.units || (document.querySelector('input[name="weatherUnits"]:checked')?.value || 'metric');
        const tempSymbol = units === 'metric' ? '°C' : '°F';

        display.innerHTML = `
            <div class="weather-main">
                <h3>${weatherData.name}, ${weatherData.country}</h3>
                <div class="weather-temp">${weatherData.temp}${tempSymbol}</div>
                <div class="weather-description">${weatherData.description}</div>
            </div>
            <div class="weather-details">
                <div class="weather-detail">
                    <strong>Feels like</strong><br>
                    ${weatherData.feelsLike}${tempSymbol}
                </div>
                <div class="weather-detail">
                    <strong>Humidity</strong><br>
                    ${weatherData.humidity}%
                </div>
                <div class="weather-detail">
                    <strong>Wind</strong><br>
                    ${weatherData.windSpeed} m/s
                </div>
                <div class="weather-detail">
                    <strong>Pressure</strong><br>
                    ${weatherData.pressure} hPa
                </div>
            </div>
        `;
    } catch (error) {
        display.innerHTML = `<div class="error">
            <h3>Weather Error</h3>
            <p>Could not load weather data for ${city}</p>
        </div>`;
    }
}

// Pokemon Widget Functions
async function searchPokemon() {
    const name = document.getElementById('pokemonName').value.trim().toLowerCase();
    if (!name) {
        alert('Please enter a Pokemon name or ID');
        return;
    }

    await loadPokemonData(name);
}

async function randomPokemon() {
    const randomId = Math.floor(Math.random() * 1010) + 1;
    await loadPokemonData(randomId.toString());
}

// TODO 3: Multi-API Integration (Hard)
// LEARNING GOAL: Fetching and combining data from multiple API sources
// SUCCESS CRITERIA:
//   - Successfully fetch data from PokeAPI (free, no key needed)
//   - Handle API response errors gracefully (404 for not found, network errors)
//   - Parse JSON response and extract relevant data (name, sprites, stats, types)
//   - Display data in a user-friendly format with images and stats
// DEBUGGING TIP: Test with both valid (pikachu, 25) and invalid (zzz, 99999) identifiers
// HINT: PokeAPI accepts both names (pikachu) and IDs (25) as identifiers
// WATCH OUT: API returns 404 for invalid Pokemon, handle this with try-catch
// EXTENSION: Add support for fetching evolution chain or Pokemon abilities
async function loadPokemonData(identifier, targetDisplayId = 'pokemonDisplay', customConfig = null) {
    const display = document.getElementById(targetDisplayId);
    if (!display) return;

    display.innerHTML = '<div class="loading">Loading Pokemon data...</div>';

    try {
        const response = await fetch(`${API_CONFIGS.pokemon.baseUrl}/${identifier}`);

        if (!response.ok) {
            throw new Error('Pokemon not found');
        }

        const pokemon = await response.json();

        const configToUse = customConfig || widgetConfig;
        const showShiny = configToUse.showShiny !== undefined ? configToUse.showShiny : (document.getElementById('showShiny')?.checked || false);
        const showStats = configToUse.showStats !== false;

        const spriteUrl = showShiny && pokemon.sprites.front_shiny
            ? pokemon.sprites.front_shiny
            : pokemon.sprites.front_default;

        let statsHtml = '';
        if (showStats) {
            statsHtml = `
                <div class="pokemon-stats">
                    ${pokemon.stats.map(stat => `
                        <div class="pokemon-stat">
                            <span>${stat.stat.name}</span>
                            <span>${stat.base_stat}</span>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        display.innerHTML = `
            <div class="pokemon-card">
                <div class="pokemon-info">
                    <h3>${pokemon.name}</h3>
                    <p><strong>ID:</strong> #${pokemon.id.toString().padStart(3, '0')}</p>
                    <p><strong>Height:</strong> ${pokemon.height / 10} m</p>
                    <p><strong>Weight:</strong> ${pokemon.weight / 10} kg</p>
                    <p><strong>Types:</strong> ${pokemon.types.map(t => t.type.name).join(', ')}</p>
                    ${statsHtml}
                </div>
                <div class="pokemon-images">
                    <img src="${spriteUrl}" alt="${pokemon.name}" style="max-width: 100px;">
                </div>
            </div>
        `;

        // Update input only if it's the main widget
        if (targetDisplayId === 'pokemonDisplay') {
            const input = document.getElementById('pokemonName');
            if (input) input.value = pokemon.name;
        }

    } catch (error) {
        display.innerHTML = `<div class="error">
            <h3>Pokemon Error</h3>
            <p>Could not find Pokemon: ${identifier}</p>
        </div>`;
    }
}

function toggleShiny() {
    if (activeWidget === 'pokemon') {
        const currentName = document.getElementById('pokemonName').value;
        if (currentName) {
            loadPokemonData(currentName);
        }
    }
}

function toggleStats() {
    if (activeWidget === 'pokemon') {
        const currentName = document.getElementById('pokemonName').value;
        if (currentName) {
            loadPokemonData(currentName);
        }
    }
}

// Space Widget Functions
async function updateSpaceData() {
    const dataType = document.getElementById('spaceDataType').value;
    await loadSpaceData(dataType);
}

async function refreshSpaceData() {
    const dataType = document.getElementById('spaceDataType').value;
    await loadSpaceData(dataType);
}

async function loadSpaceData(dataType, targetDisplayId = 'spaceDisplay', customConfig = null) {
    const display = document.getElementById(targetDisplayId);
    if (!display) return;

    // Show/hide Mars controls if it's the main widget
    const marsControls = document.getElementById('marsRoverControls');
    if (targetDisplayId === 'spaceDisplay' && marsControls) {
        marsControls.style.display = dataType === 'mars' ? 'flex' : 'none';
    }

    display.innerHTML = '<div class="loading">Loading space data...</div>';

    try {
        let spaceData;
        const configToUse = customConfig || widgetConfig;
        const apiKey = configToUse.apiKey || API_CONFIGS.space.apiKey || 'DEMO_KEY';

        switch (dataType) {
            case 'apod':
                spaceData = await loadAPOD(apiKey);
                break;
            case 'mars':
                const sol = configToUse.marsSol || document.getElementById('marsSol')?.value || 1000;
                const camera = configToUse.marsCamera || document.getElementById('marsCamera')?.value || 'all';
                spaceData = await loadMarsPhotos(sol, camera, apiKey);
                break;
            case 'neo':
                spaceData = await loadNearEarthObjects(apiKey);
                break;
            default:
                throw new Error('Unknown data type');
        }

        display.innerHTML = spaceData;

    } catch (error) {
        display.innerHTML = `<div class="error">
            <h3>Space Data Error</h3>
            <p>Could not load space data: ${error.message}</p>
        </div>`;
    }
}

async function loadAPOD(apiKey) {
    try {
        const response = await fetch(`${API_CONFIGS.space.baseUrl}/planetary/apod?api_key=${apiKey}`);
        if (!response.ok) throw new Error('APOD data not found');
        const apodData = await response.json();

        return `
            <div class="space-content">
                <h3>${apodData.title}</h3>
                <p class="space-date">${apodData.date}</p>
                <img src="${apodData.url}" alt="${apodData.title}" class="space-image" style="width: 100%; max-width: 600px; border-radius: 8px; margin: 20px 0;">
                <div class="space-description">
                    <h4>Explanation</h4>
                    <p>${apodData.explanation}</p>
                </div>
            </div>
        `;
    } catch (error) {
        throw new Error('APOD fetch failed: ' + error.message);
    }
}

async function loadMarsPhotos(sol = 1000, camera = 'all', apiKey = 'DEMO_KEY') {
    try {
        let url = `${API_CONFIGS.space.baseUrl}/mars-photos/api/v1/rovers/curiosity/photos?sol=${sol}&api_key=${apiKey}`;
        if (camera !== 'all') {
            url += `&camera=${camera}`;
        }

        const response = await fetch(url);
        if (!response.ok) throw new Error('Mars photos not found');
        const data = await response.json();

        if (!data.photos || data.photos.length === 0) {
            return `
                <div class="space-content">
                    <h3>Mars Rover Photos - Sol ${sol}</h3>
                    <p>No photos found for this sol/camera combination. Try a different sol (e.g., 1000, 2000) or another camera.</p>
                </div>
            `;
        }

        const photosHtml = data.photos.slice(0, 12).map(photo => `
            <div class="mars-photo" style="background: rgba(255,255,255,0.05); padding: 10px; border-radius: 8px;">
                <img src="${photo.img_src}" alt="Mars Rover Photo" style="width: 100%; height: 150px; object-fit: cover; border-radius: 4px; border: 1px solid #333;">
                <p style="margin-top: 5px; font-size: 0.8em; color: #aaa;">${photo.camera.name} - ${photo.rover.name}</p>
            </div>
        `).join('');

        return `
            <div class="space-content">
                <h3>Mars Rover Photos - Sol ${sol}</h3>
                <p>Showing ${data.photos.length > 12 ? 'first 12 of ' + data.photos.length : data.photos.length} photos</p>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin-top: 20px;">
                    ${photosHtml}
                </div>
            </div>
        `;
    } catch (error) {
        throw new Error('Mars photos fetch failed: ' + error.message);
    }
}

async function loadNearEarthObjects(apiKey) {
    try {
        const today = new Date().toISOString().split('T')[0];
        const response = await fetch(`${API_CONFIGS.space.baseUrl}/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${apiKey}`);
        if (!response.ok) throw new Error('NEO data not found');
        const data = await response.json();

        const neos = data.near_earth_objects[today] || [];

        if (neos.length === 0) {
            return `
                <div class="space-content">
                    <h3>Near Earth Objects Today</h3>
                    <p>No objects tracked for today.</p>
                </div>
            `;
        }

        const neoHtml = neos.slice(0, 5).map(neo => `
            <div style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 8px; margin-bottom: 10px;">
                <h4 style="color: #74b9ff;">${neo.name}</h4>
                <p><strong>Diameter:</strong> ${neo.estimated_diameter.meters.estimated_diameter_min.toFixed(1)}-${neo.estimated_diameter.meters.estimated_diameter_max.toFixed(1)} m</p>
                <p><strong>Velocity:</strong> ${parseFloat(neo.close_approach_data[0].relative_velocity.kilometers_per_hour).toLocaleString()} km/h</p>
                <p><strong>Miss Distance:</strong> ${parseFloat(neo.close_approach_data[0].miss_distance.kilometers).toLocaleString()} km</p>
                <p style="color: ${neo.is_potentially_hazardous_asteroid ? '#ff6b6b' : '#51cf66'}; font-weight: bold;">
                    ${neo.is_potentially_hazardous_asteroid ? '⚠ Potentially Hazardous' : '✅ Safe'}
                </p>
            </div>
        `).join('');

        return `
            <div class="space-content">
                <h3>Near Earth Objects Today</h3>
                <p>Tracking ${neos.length} asteroids approaching Earth</p>
                <div style="margin-top: 20px;">
                    ${neoHtml}
                </div>
            </div>
        `;
    } catch (error) {
        throw new Error('NEO fetch failed: ' + error.message);
    }
}

// Quotes Widget Functions
async function updateQuotes() {
    await loadQuoteData();
}

async function getNewQuote() {
    await loadQuoteData();
}

async function loadQuoteData(targetDisplayId = 'quotesDisplay', customConfig = null) {
    const display = document.getElementById(targetDisplayId);
    if (!display) return;

    display.innerHTML = '<div class="loading">Loading inspirational quote...</div>';

    try {
        // For demo purposes, use predefined quotes
        const quotes = [
            { content: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
            { content: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs" },
            { content: "Life is what happens to you while you're busy making other plans.", author: "John Lennon" },
            { content: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
            { content: "It is during our darkest moments that we must focus to see the light.", author: "Aristotle" }
        ];

        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

        display.innerHTML = `
            <div class="quote-text" style="font-size: 1.1em; margin-bottom: 10px;">"${randomQuote.content}"</div>
            <div class="quote-author">— ${randomQuote.author}</div>
        `;

    } catch (error) {
        display.innerHTML = `<div class="error">
            <h3>Quote Error</h3>
            <p>Could not load inspirational quote</p>
        </div>`;
    }
}

// TODO 4: Widget Communication & Events (Medium)
// LEARNING GOAL: Implementing auto-refresh with intervals and event handling
// SUCCESS CRITERIA:
//   - Toggle auto-refresh on/off based on checkbox state
//   - Store interval ID in autoRefreshIntervals Map for later cleanup
//   - Clear interval when auto-refresh is disabled
//   - Only refresh the active widget (avoid refreshing inactive widgets)
// DEBUGGING TIP: Use console.log to track when intervals are created/cleared
// HINT: setInterval returns an ID that you need to store for clearInterval
// WATCH OUT: Always clear intervals when toggling off to prevent memory leaks
// EXTENSION: Add different refresh rates for different widget types
function toggleAutoRefresh() {
    const autoRefreshCheckbox = document.getElementById('autoRefresh');
    if (!autoRefreshCheckbox) return;

    const isEnabled = autoRefreshCheckbox.checked;

    // Set a default 30s interval if enabled, or 0 if disabled
    widgetConfig.refreshInterval = isEnabled ? 30 : 0;

    // Setup the interval using our robust helper
    setupAutoRefreshFromConfig();

    // Save the preference
    if (activeWidget) {
        localStorage.setItem(`widget_config_${activeWidget}`, JSON.stringify(widgetConfig));
    }

    console.log(`Auto-refresh ${isEnabled ? 'enabled (30s)' : 'disabled'} for ${activeWidget}`);
}

// Widget Controls
async function refreshWidget() {
    if (activeWidget) {
        await initializeWidget(activeWidget);
    }
}

function customizeWidget() {
    const configDiv = document.getElementById('widgetConfig');
    const isVisible = configDiv.style.display !== 'none';

    configDiv.style.display = isVisible ? 'none' : 'block';

    if (!isVisible) {
        loadWidgetConfig();
    }
}

// TODO 2: Widget Configuration System (Medium)
// LEARNING GOAL: Creating dynamic configuration panels for different widget types
// SUCCESS CRITERIA:
//   - Configuration panel displays correct controls for each widget type
//   - Controls are properly labeled and have appropriate default values
//   - Configuration options match the widget's functionality
// DEBUGGING TIP: Use document.getElementById to verify elements are created correctly
// HINT: Each widget type needs different configuration options (weather needs units, pokemon needs display options)
// WATCH OUT: Make sure input IDs match what you'll reference in applyConfig()
// TODO 2: Widget Configuration System (Medium)
// LEARNING GOAL: Creating dynamic configuration panels for different widget types
// SUCCESS CRITERIA:
//   - Configuration panel displays correct controls for each widget type
//   - Controls are properly labeled and have appropriate default values
//   - Configuration options match the widget's functionality
// DEBUGGING TIP: Use document.getElementById to verify elements are created correctly
// HINT: Each widget type needs different configuration options (weather needs units, pokemon needs display options)
// WATCH OUT: Make sure input IDs match what you'll reference in applyConfig()
function loadWidgetConfig() {
    const configControls = document.getElementById('configControls');

    // HTML for common settings (Title and Refresh)
    let commonHtml = `
        <div class="config-section">
            <h4>General Settings</h4>
            <label>Widget Title:
                <input type="text" id="configTitle" value="${widgetConfig.title || getWidgetTitle(activeWidget)}">
            </label>
            <label>Refresh Interval (seconds, 0 to disable):
                <input type="number" id="configRefreshInterval" value="${widgetConfig.refreshInterval || 0}" min="0" step="10">
            </label>
        </div>
        <hr>
    `;

    let specificHtml = '';
    switch (activeWidget) {
        case 'weather':
            specificHtml = `
                <div class="config-section">
                    <h4>Weather Settings</h4>
                    <label>Default City:
                        <input type="text" id="configDefaultCity" value="${widgetConfig.defaultCity || 'London'}">
                    </label>
                    <label>Temperature Units:
                        <select id="configUnits">
                            <option value="metric" ${widgetConfig.units === 'metric' ? 'selected' : ''}>Celsius</option>
                            <option value="imperial" ${widgetConfig.units === 'imperial' ? 'selected' : ''}>Fahrenheit</option>
                        </select>
                    </label>
                </div>
            `;
            break;
        case 'pokemon':
            specificHtml = `
                <div class="config-section">
                    <h4>Pokemon Settings</h4>
                    <label>Default Pokemon:
                        <input type="text" id="configDefaultPokemon" value="${widgetConfig.defaultPokemon || 'pikachu'}">
                    </label>
                    <label>
                        <input type="checkbox" id="configShowShiny" ${widgetConfig.showShiny ? 'checked' : ''}> Show shiny forms by default
                    </label>
                    <label>
                        <input type="checkbox" id="configShowStats" ${widgetConfig.showStats !== false ? 'checked' : ''}> Show stats by default
                    </label>
                </div>
            `;
            break;
        case 'space':
            specificHtml = `
                <div class="config-section">
                    <h4>Space Settings</h4>
                    <label>NASA API Key:
                        <input type="text" id="configNasaKey" value="${widgetConfig.apiKey || 'DEMO_KEY'}">
                    </label>
                    <label>Default Data Type:
                        <select id="configSpaceType">
                            <option value="apod" ${widgetConfig.defaultSpaceType === 'apod' ? 'selected' : ''}>Astronomy Picture of the Day</option>
                            <option value="mars" ${widgetConfig.defaultSpaceType === 'mars' ? 'selected' : ''}>Mars Rover Photos</option>
                            <option value="neo" ${widgetConfig.defaultSpaceType === 'neo' ? 'selected' : ''}>Near Earth Objects</option>
                        </select>
                    </label>
                </div>
            `;
            break;
        case 'quotes':
            specificHtml = `
                <div class="config-section">
                    <h4>Quotes Settings</h4>
                    <label>Default Category:
                        <select id="configQuoteCategory">
                            <option value="inspirational" ${widgetConfig.category === 'inspirational' ? 'selected' : ''}>Inspirational</option>
                            <option value="motivational" ${widgetConfig.category === 'motivational' ? 'selected' : ''}>Motivational</option>
                            <option value="life" ${widgetConfig.category === 'life' ? 'selected' : ''}>Life</option>
                            <option value="success" ${widgetConfig.category === 'success' ? 'selected' : ''}>Success</option>
                        </select>
                    </label>
                </div>
            `;
            break;
    }

    configControls.innerHTML = commonHtml + specificHtml;
}

function applyConfig() {
    // Capture values from inputs
    widgetConfig.title = document.getElementById('configTitle').value;
    widgetConfig.refreshInterval = parseInt(document.getElementById('configRefreshInterval').value) || 0;

    switch (activeWidget) {
        case 'weather':
            widgetConfig.defaultCity = document.getElementById('configDefaultCity').value;
            widgetConfig.units = document.getElementById('configUnits').value;
            break;
        case 'pokemon':
            widgetConfig.defaultPokemon = document.getElementById('configDefaultPokemon').value;
            widgetConfig.showShiny = document.getElementById('configShowShiny').checked;
            widgetConfig.showStats = document.getElementById('configShowStats').checked;
            break;
        case 'space':
            widgetConfig.apiKey = document.getElementById('configNasaKey').value;
            widgetConfig.defaultSpaceType = document.getElementById('configSpaceType').value;
            API_CONFIGS.space.apiKey = widgetConfig.apiKey;
            break;
        case 'quotes':
            widgetConfig.category = document.getElementById('configQuoteCategory').value;
            break;
    }

    // Save to localStorage
    localStorage.setItem(`widget_config_${activeWidget}`, JSON.stringify(widgetConfig));

    // Apply changes immediately
    document.getElementById('widgetTitle').textContent = widgetConfig.title;

    // Hide config panel
    document.getElementById('widgetConfig').style.display = 'none';

    // Refresh widget with new config
    refreshWidget();

    // Reset auto-refresh
    setupAutoRefreshFromConfig();
}

function resetConfig() {
    if (confirm('Are you sure you want to reset this widget to default settings?')) {
        localStorage.removeItem(`widget_config_${activeWidget}`);
        loadWidget(activeWidget);
    }
}

// Helper: Apply config to widget inputs (like units radio, checkboxes)
function applyConfigToInputs() {
    if (!activeWidget) return;

    switch (activeWidget) {
        case 'weather':
            if (widgetConfig.units) {
                const radio = document.querySelector(`input[name="weatherUnits"][value="${widgetConfig.units}"]`);
                if (radio) radio.checked = true;
            }
            if (widgetConfig.defaultCity) {
                const cityInput = document.getElementById('weatherCity');
                if (cityInput) cityInput.value = widgetConfig.defaultCity;
            }
            break;
        case 'pokemon':
            if (widgetConfig.defaultPokemon) {
                const pokeInput = document.getElementById('pokemonName');
                if (pokeInput) pokeInput.value = widgetConfig.defaultPokemon;
            }
            const shinyCheck = document.getElementById('showShiny');
            if (shinyCheck) shinyCheck.checked = widgetConfig.showShiny || false;
            const statsCheck = document.getElementById('showStats');
            if (statsCheck) statsCheck.checked = widgetConfig.showStats !== false;
            break;
        case 'space':
            if (widgetConfig.defaultSpaceType) {
                const spaceSelect = document.getElementById('spaceDataType');
                if (spaceSelect) spaceSelect.value = widgetConfig.defaultSpaceType;
            }
            if (widgetConfig.apiKey) {
                const keyInput = document.getElementById('nasaApiKey');
                if (keyInput) keyInput.value = widgetConfig.apiKey;
            }
            break;
        case 'quotes':
            if (widgetConfig.category) {
                const catSelect = document.getElementById('quoteCategory');
                if (catSelect) catSelect.value = widgetConfig.category;
            }
            if (widgetConfig.refreshInterval > 0) {
                const autoRefresh = document.getElementById('autoRefresh');
                if (autoRefresh) autoRefresh.checked = true;
            }
            break;
    }
}

// Helper: Setup auto-refresh based on config
function setupAutoRefreshFromConfig() {
    // Clear existing interval for this widget
    const existing = autoRefreshIntervals.get(activeWidget);
    if (existing) {
        clearInterval(existing);
        autoRefreshIntervals.delete(activeWidget);
    }

    // If interval set, start it
    if (widgetConfig.refreshInterval > 0) {
        const interval = setInterval(() => {
            refreshWidget();
        }, widgetConfig.refreshInterval * 1000);
        autoRefreshIntervals.set(activeWidget, interval);

        // Update checkbox if it exists in the UI
        const autoRefreshCheckbox = document.getElementById('autoRefresh');
        if (autoRefreshCheckbox) autoRefreshCheckbox.checked = true;
    } else {
        const autoRefreshCheckbox = document.getElementById('autoRefresh');
        if (autoRefreshCheckbox) autoRefreshCheckbox.checked = false;
    }
}

function closeWidget() {
    document.getElementById('widgetContainer').style.display = 'none';

    // Clear only the auto-refresh interval for the active main widget
    if (activeWidget) {
        const interval = autoRefreshIntervals.get(activeWidget);
        if (interval) {
            clearInterval(interval);
            autoRefreshIntervals.delete(activeWidget);
        }
    }

    activeWidget = null;
}

// Dashboard Functions
function showDashboard() {
    document.getElementById('dashboard').style.display = 'block';
    document.getElementById('dashboard').scrollIntoView({ behavior: 'smooth' });
}

function addWidgetToDashboard() {
    if (!activeWidget) {
        alert('Please select and configure a widget first');
        return;
    }

    // Capture specific live state from UI before adding
    let currentConfig = JSON.parse(JSON.stringify(widgetConfig));

    switch (activeWidget) {
        case 'weather':
            currentConfig.defaultCity = document.getElementById('weatherCity')?.value || currentConfig.defaultCity;
            currentConfig.units = document.querySelector('input[name="weatherUnits"]:checked')?.value || currentConfig.units;
            break;
        case 'pokemon':
            currentConfig.defaultPokemon = document.getElementById('pokemonName')?.value || currentConfig.defaultPokemon;
            currentConfig.showShiny = document.getElementById('showShiny')?.checked || false;
            currentConfig.showStats = document.getElementById('showStats')?.checked !== false;
            break;
        case 'space':
            currentConfig.defaultSpaceType = document.getElementById('spaceDataType')?.value || currentConfig.defaultSpaceType;
            if (currentConfig.defaultSpaceType === 'mars') {
                currentConfig.marsSol = document.getElementById('marsSol')?.value || 1000;
                currentConfig.marsCamera = document.getElementById('marsCamera')?.value || 'all';
            }
            break;
        case 'quotes':
            currentConfig.category = document.getElementById('quoteCategory')?.value || currentConfig.category;
            break;
    }

    // Create a unique instance of the widget with its current configuration
    const widget = {
        id: Date.now(),
        type: activeWidget,
        title: widgetConfig.title || getWidgetTitle(activeWidget),
        config: currentConfig
    };

    dashboardWidgets.push(widget);

    // Persist dashboard state
    localStorage.setItem('dashboard_widgets', JSON.stringify(dashboardWidgets));

    renderDashboard();
    showDashboard();
}

// TODO 5: Dashboard Layout Management (Hard)
// LEARNING GOAL: Dynamic UI generation and array-based rendering
// SUCCESS CRITERIA:
//   - Render all widgets from dashboardWidgets array
//   - Each widget displays with correct title and remove button
//   - Empty state message shows when no widgets are added
//   - Mini-widget placeholders are initialized after rendering
// DEBUGGING TIP: Use console.log(dashboardWidgets) to inspect the widget array
// HINT: Use .map() to transform widget objects into HTML strings, then .join('') to combine
// WATCH OUT: Each widget needs a unique data-widget-id for removal functionality
// EXTENSION: Add drag-and-drop to reorder widgets in the dashboard
function renderDashboard() {
    const grid = document.getElementById('dashboardGrid');

    if (dashboardWidgets.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: #666; grid-column: 1/-1;">No widgets added yet. Configure a widget and click "Add to Dashboard".</p>';
        return;
    }

    grid.innerHTML = dashboardWidgets.map(widget => `
        <div class="dashboard-widget" data-widget-id="${widget.id}">
            <button class="remove-widget" onclick="removeFromDashboard(${widget.id})">×</button>
            <div class="dashboard-widget-header">
                <span class="widget-icon">${WIDGET_ICONS[widget.type] || '🧩'}</span>
                <h3>${widget.title}</h3>
            </div>
            <div class="mini-widget" id="mini-${widget.id}">
                <div class="loading">Loading...</div>
            </div>
        </div>
    `).join('');

    // Initialize mini widgets
    dashboardWidgets.forEach(widget => {
        initializeMiniWidget(widget);
    });
}

function removeFromDashboard(widgetId) {
    // Clear interval first
    const interval = autoRefreshIntervals.get(`dashboard-${widgetId}`);
    if (interval) {
        clearInterval(interval);
        autoRefreshIntervals.delete(`dashboard-${widgetId}`);
    }

    dashboardWidgets = dashboardWidgets.filter(w => w.id !== widgetId);
    renderDashboard();

    // Persist dashboard state
    localStorage.setItem('dashboard_widgets', JSON.stringify(dashboardWidgets));
}

function clearDashboard() {
    // Clear all dashboard intervals
    dashboardWidgets.forEach(w => {
        const interval = autoRefreshIntervals.get(`dashboard-${w.id}`);
        if (interval) {
            clearInterval(interval);
            autoRefreshIntervals.delete(`dashboard-${w.id}`);
        }
    });

    dashboardWidgets = [];
    localStorage.removeItem('dashboard_widgets');
    renderDashboard();
}

function exportDashboard() {
    const data = {
        widgets: dashboardWidgets,
        exported: new Date().toISOString(),
        version: '1.0'
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'widget-dashboard.json';
    a.click();

    URL.revokeObjectURL(url);
}

function initializeMiniWidget(widget) {
    const containerId = `mini-${widget.id}`;

    // Load real data for the dashboard widget
    switch (widget.type) {
        case 'weather':
            const city = widget.config.defaultCity || 'London';
            loadWeatherData(city, containerId, widget.config);
            break;
        case 'pokemon':
            const pokemon = widget.config.defaultPokemon || 'pikachu';
            loadPokemonData(pokemon, containerId, widget.config);
            break;
        case 'space':
            const spaceType = widget.config.defaultSpaceType || 'apod';
            loadSpaceData(spaceType, containerId, widget.config);
            break;
        case 'quotes':
            loadQuoteData(containerId, widget.config);
            break;
    }

    // Setup independent auto-refresh for this dashboard widget
    if (widget.config.refreshInterval > 0) {
        const interval = setInterval(() => {
            initializeMiniWidget(widget);
        }, widget.config.refreshInterval * 1000);
        autoRefreshIntervals.set(`dashboard-${widget.id}`, interval);
    }
}

// Utility Functions
function showWidgetError(message) {
    const content = document.getElementById('widgetContent');
    content.innerHTML = `
        <div class="error">
            <h3>Widget Error</h3>
            <p>${message}</p>
            <button onclick="refreshWidget()" class="btn btn-primary">Try Again</button>
        </div>
    `;
}

// Simulate APIs for demo purposes
async function simulateWeatherAPI(city) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const cities = {
        'london': { name: 'London', country: 'GB', temp: 15, feelsLike: 13, humidity: 72, windSpeed: 3.2, pressure: 1013, description: 'partly cloudy' },
        'paris': { name: 'Paris', country: 'FR', temp: 18, feelsLike: 16, humidity: 65, windSpeed: 2.8, pressure: 1015, description: 'clear sky' },
        'tokyo': { name: 'Tokyo', country: 'JP', temp: 22, feelsLike: 24, humidity: 58, windSpeed: 4.1, pressure: 1009, description: 'light rain' },
        'new york': { name: 'New York', country: 'US', temp: 12, feelsLike: 10, humidity: 68, windSpeed: 5.2, pressure: 1012, description: 'overcast clouds' }
    };

    const cityData = cities[city.toLowerCase()] || {
        name: city,
        country: 'Unknown',
        temp: Math.floor(Math.random() * 30) + 5,
        feelsLike: Math.floor(Math.random() * 30) + 5,
        humidity: Math.floor(Math.random() * 40) + 40,
        windSpeed: Math.floor(Math.random() * 10) + 1,
        pressure: Math.floor(Math.random() * 50) + 990,
        description: 'clear sky'
    };

    return cityData;
}

// Load sample widgets for demonstration
function loadSampleWidgets() {
    // This could pre-load some example widgets
    console.log('Sample widgets loaded');
}

// Export functions for global access
window.loadWidget = loadWidget;
window.refreshWidget = refreshWidget;
window.customizeWidget = customizeWidget;
window.closeWidget = closeWidget;
window.updateWeather = updateWeather;
window.searchPokemon = searchPokemon;
window.randomPokemon = randomPokemon;
window.toggleShiny = toggleShiny;
window.toggleStats = toggleStats;
window.updateSpaceData = updateSpaceData;
window.refreshSpaceData = refreshSpaceData;
window.updateQuotes = updateQuotes;
window.getNewQuote = getNewQuote;
window.toggleAutoRefresh = toggleAutoRefresh;
window.applyConfig = applyConfig;
window.resetConfig = resetConfig;
window.addWidgetToDashboard = addWidgetToDashboard;
window.removeFromDashboard = removeFromDashboard;
window.clearDashboard = clearDashboard;
window.exportDashboard = exportDashboard;

/*
========================================================================================
STUDENT INSTRUCTIONS: API Widget Builder Challenge
========================================================================================

OVERVIEW:
This activity teaches you how to build a modular widget system that integrates multiple
APIs into a customizable dashboard. You'll learn component-based architecture, state
management, and how to coordinate multiple data sources in a single application.

WHAT'S ALREADY WORKING (65-70% COMPLETE):
✅ Widget loading system with templates
✅ Four different widgets (Weather, Pokemon, Space, Quotes)
✅ All API fetch functions are implemented
✅ Display functions for showing data
✅ Basic styling and layout

YOUR TASKS (30-35% TO COMPLETE):

========================================================================================
TODO 1: Basic Widget Initialization (Easy) - 15 minutes
========================================================================================
LOCATION: Line 115 - initializeWidget() function

WHAT YOU'LL LEARN:
- How to initialize different widget types with default data
- Using switch statements for multi-option logic
- Async/await patterns for sequential operations

SUCCESS CRITERIA:
✓ All four widget types load with their default data
✓ Weather widget shows London weather
✓ Pokemon widget shows Pikachu
✓ Space widget shows Astronomy Picture of the Day
✓ Quotes widget shows a random inspirational quote

TESTING STEPS:
1. Click each widget button in the Widget Library
2. Verify default data loads correctly
3. Check browser console for any initialization errors
4. Try clicking widgets multiple times

DEBUGGING TIPS:
- Open Developer Tools (F12) → Console tab
- Look for error messages during widget initialization
- Use console.log(widgetType) to see which widget is being loaded
- Verify that helper functions (loadWeatherData, etc.) are called

========================================================================================
TODO 2: Widget Configuration System (Medium) - 20 minutes
========================================================================================
LOCATION: Line 505 - loadWidgetConfig() function

WHAT YOU'LL LEARN:
- Dynamic HTML generation based on application state
- Creating different UI controls (inputs, selects, checkboxes)
- Designing user-friendly configuration interfaces

SUCCESS CRITERIA:
✓ Configuration panel appears when clicking "Customize" button
✓ Each widget type shows appropriate configuration options
✓ Weather widget offers units selection (Celsius/Fahrenheit)
✓ Pokemon widget has display options (shiny, stats)
✓ All input elements have correct IDs for later reference

TESTING STEPS:
1. Load a widget (e.g., Weather widget)
2. Click the "Customize" button
3. Verify configuration controls appear
4. Switch to different widgets and check their config options
5. Inspect HTML to verify input IDs are correct

DEBUGGING TIPS:
- Check that activeWidget variable is set correctly
- Use console.log(activeWidget) before the switch statement
- Verify configControls element exists: console.log(configControls)
- Test with all four widget types

========================================================================================
TODO 3: Multi-API Integration (Hard) - 30 minutes
========================================================================================
LOCATION: Line 230 - loadPokemonData() function

WHAT YOU'LL LEARN:
- Integrating with real-world APIs (PokeAPI)
- Handling different response formats
- Error handling for network failures and invalid data
- Parsing complex JSON structures

SUCCESS CRITERIA:
✓ Successfully fetch Pokemon data using name or ID
✓ Display Pokemon sprite image
✓ Show Pokemon stats (HP, Attack, Defense, etc.)
✓ Handle errors gracefully (invalid Pokemon names)
✓ Support both shiny and normal forms

API ENDPOINTS:
- PokeAPI Base: https://pokeapi.co/api/v2/pokemon
- Get Pokemon by name: https://pokeapi.co/api/v2/pokemon/pikachu
- Get Pokemon by ID: https://pokeapi.co/api/v2/pokemon/25

TESTING STEPS:
1. Load Pokemon widget and verify "pikachu" appears
2. Search for "charizard" - should show fire Pokemon
3. Try searching by ID: "25" should show Pikachu
4. Test error handling: search "zzz" (invalid Pokemon)
5. Toggle "Show Shiny" checkbox and verify sprite changes

DEBUGGING TIPS:
- Log the full API response: console.log(pokemon)
- Check response.ok before parsing JSON
- Verify sprite URLs: console.log(pokemon.sprites.front_default)
- Test with these valid Pokemon: pikachu, charizard, bulbasaur, eevee
- Test with these IDs: 1, 25, 150 (Bulbasaur, Pikachu, Mewtwo)

COMMON ERRORS:
- "Pokemon not found" → Check spelling or try a different name
- "Cannot read property 'sprites'" → API response may be malformed
- Network error → Check internet connection

========================================================================================
TODO 4: Widget Communication & Events (Medium) - 25 minutes
========================================================================================
LOCATION: Line 479 - toggleAutoRefresh() function

WHAT YOU'LL LEARN:
- Using JavaScript intervals for periodic tasks
- Managing interval IDs to prevent memory leaks
- Event-driven programming with checkboxes
- Map data structure for storing interval references

SUCCESS CRITERIA:
✓ Auto-refresh checkbox toggles periodic updates
✓ Quotes refresh every 30 seconds when enabled
✓ Interval stops cleanly when checkbox is unchecked
✓ No memory leaks from orphaned intervals

TESTING STEPS:
1. Load the Quotes widget
2. Enable "Auto-refresh" checkbox
3. Watch quotes change every 30 seconds
4. Disable checkbox and verify updates stop
5. Re-enable and verify it works again
6. Check console for interval creation/cleanup logs

DEBUGGING TIPS:
- Log interval creation: console.log('Interval created:', interval)
- Log interval cleanup: console.log('Interval cleared')
- Check autoRefreshIntervals Map: console.log(autoRefreshIntervals)
- Verify only one interval exists at a time
- Use setInterval documentation: https://developer.mozilla.org/en-US/docs/Web/API/setInterval

EXTENSION CHALLENGE:
- Add different refresh rates for different widgets
- Weather: 5 minutes (300000ms)
- Quotes: 30 seconds (30000ms)
- Space: 1 hour (3600000ms)

========================================================================================
TODO 5: Dashboard Layout Management (Hard) - 30 minutes
========================================================================================
LOCATION: Line 654 - renderDashboard() function

WHAT YOU'LL LEARN:
- Array-based rendering patterns
- Dynamic HTML generation with .map() and .join()
- Managing collections of UI components
- Event delegation and data attributes

SUCCESS CRITERIA:
✓ Dashboard displays all added widgets in a grid layout
✓ Each widget shows correct title and icon
✓ Remove button (×) works for each widget
✓ Empty state message when no widgets are added
✓ Dashboard updates automatically when widgets are added/removed

TESTING STEPS:
1. Configure a Weather widget and click "Add to Dashboard"
2. Verify widget appears in the dashboard grid
3. Add more widgets (Pokemon, Space, Quotes)
4. Click the × button to remove a widget
5. Remove all widgets and verify empty state message
6. Click "Export Dashboard" to test JSON export

DEBUGGING TIPS:
- Log dashboardWidgets array: console.log(dashboardWidgets)
- Verify each widget has unique ID: console.log(widget.id)
- Check grid innerHTML after rendering
- Test with 1, 3, and 6+ widgets to see grid behavior
- Inspect data-widget-id attributes in DevTools

ADVANCED DEBUGGING:
- Use Array.map() documentation: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map
- Template literals guide: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals

========================================================================================
LEARNING PATH (Recommended Order):
========================================================================================

BEGINNER (Start Here):
1. Complete TODO 1 first - it's the easiest and gets widgets working
2. Test all four widget types to understand the system
3. Read through existing code to see patterns

INTERMEDIATE:
4. Complete TODO 2 to add configuration controls
5. Complete TODO 4 to add auto-refresh functionality
6. Experiment with different configuration options

ADVANCED:
7. Complete TODO 3 for real API integration
8. Complete TODO 5 for dashboard management
9. Try the extension challenges below

========================================================================================
EXTENSION CHALLENGES (For Advanced Students):
========================================================================================

🌟 CHALLENGE 1: Add a fifth widget type
- Choose an API from this list: https://github.com/public-apis/public-apis
- Create a new widget template in HTML
- Add API integration in script.js
- Add configuration options

🌟 CHALLENGE 2: Widget persistence
- Save dashboard layout to localStorage
- Load saved widgets on page refresh
- Add "Load Saved Dashboard" button

🌟 CHALLENGE 3: Widget customization
- Allow users to resize widgets
- Add color theme options (dark mode, light mode)
- Create widget presets (News Dashboard, Gaming Dashboard, etc.)

🌟 CHALLENGE 4: Advanced API features
- Add pagination for Pokemon list (previous/next buttons)
- Show 7-day weather forecast instead of current weather
- Display multiple Mars rover photos in a carousel

🌟 CHALLENGE 5: Dashboard analytics
- Track which widgets are used most
- Show "Most Popular Widget" badge
- Add usage statistics to dashboard

========================================================================================
API DOCUMENTATION:
========================================================================================

WEATHER API (Simulated):
- This activity uses simulated weather data for offline testing
- Production version would use: https://openweathermap.org/api
- Cities available: London, Paris, Tokyo, New York

POKEMON API (Real - No Key Required):
- Base URL: https://pokeapi.co/api/v2
- Documentation: https://pokeapi.co/docs/v2
- No rate limits for reasonable usage
- Returns JSON with sprites, stats, types, abilities

NASA API (Simulated):
- This activity uses simulated NASA data
- Production version would use: https://api.nasa.gov/
- Requires free API key from NASA
- Available data: APOD, Mars Rover, Near Earth Objects

QUOTES API (Simulated):
- This activity uses predefined quotes
- Production version could use: https://quotable.io/
- No authentication required
- Returns random inspirational quotes

========================================================================================
SUCCESS CRITERIA FOR COMPLETION:
========================================================================================

✅ ALL 5 TODOs COMPLETED
✅ All four widget types load and display correctly
✅ Configuration panel works for all widgets
✅ Pokemon widget fetches real data from PokeAPI
✅ Auto-refresh toggles on/off properly
✅ Dashboard displays multiple widgets in a grid
✅ Remove widget functionality works
✅ Export dashboard creates valid JSON file
✅ No console errors during normal operation
✅ Code is well-commented with your own notes

========================================================================================
DEBUGGING CHECKLIST (If Something Goes Wrong):
========================================================================================

❌ Widget won't load:
   → Check browser console for errors
   → Verify widget template exists in HTML
   → Check that loadWidget() is called correctly

❌ API fetch fails:
   → Check internet connection
   → Verify API endpoint URL is correct
   → Look for CORS errors in console
   → Test API URL directly in browser

❌ Configuration not working:
   → Verify configControls element exists
   → Check that input IDs match what applyConfig() expects
   → Use console.log to debug switch statement

❌ Dashboard not rendering:
   → Check dashboardWidgets array length
   → Verify renderDashboard() is called after adding widgets
   → Inspect HTML to see if grid element exists

❌ Auto-refresh not stopping:
   → Check that clearInterval() is called with correct ID
   → Verify interval is removed from autoRefreshIntervals Map
   → Test with console.log to track interval lifecycle

========================================================================================
FINAL TIPS:
========================================================================================

📚 READ THE CODE FIRST
   Before making changes, read through the entire file to understand the structure

🧪 TEST INCREMENTALLY
   Complete one TODO, test it thoroughly, then move to the next

💬 USE CONSOLE.LOG LIBERALLY
   Add console.log statements to understand data flow

🔍 INSPECT THE DOM
   Use browser DevTools to inspect generated HTML

📖 REFERENCE THE DOCS
   Check MDN Web Docs when you encounter unfamiliar concepts

🤝 ASK FOR HELP
   If stuck for more than 15 minutes, ask your instructor

🎉 CELEBRATE PROGRESS
   Each working TODO is an achievement - you're building something complex!

========================================================================================
HAVE FUN BUILDING YOUR WIDGET DASHBOARD!
========================================================================================
*/