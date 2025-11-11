
var API_KEY = '85a005faa58f4f03b6e140851251111';
var API_BASE_URL = 'https://api.weatherapi.com/v1';

// Global Variables
var currentLang = 'ar';
var searchTimeout = null;
var currentLocation = null;

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize Application
function initializeApp() {
    setupEventListeners();
    setupLanguageToggle();
    setupNavigation();
    loadDefaultWeather();
}

// Setup Event Listeners
function setupEventListeners() {
    var searchInput = document.getElementById('citySearch');
    var searchBtn = document.getElementById('searchBtn');
    var subscribeBtn = document.getElementById('subscribeBtn');
    var loginForm = document.getElementById('loginForm');

    if (searchInput) {
        searchInput.addEventListener('input', handleSearchInput);
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch();
            }
        });
    }

    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }

    if (subscribeBtn) {
        subscribeBtn.addEventListener('click', handleSubscribe);
    }

    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }
}

// Setup Language Toggle
function setupLanguageToggle() {
    var langToggle = document.getElementById('langToggle');
    if (langToggle) {
        langToggle.addEventListener('click', toggleLanguage);
    }
}

// Toggle Language
function toggleLanguage() {
    if (currentLang === 'ar') {
        currentLang = 'en';
        document.documentElement.setAttribute('lang', 'en');
        document.documentElement.setAttribute('dir', 'ltr');
    } else {
        currentLang = 'ar';
        document.documentElement.setAttribute('lang', 'ar');
        document.documentElement.setAttribute('dir', 'rtl');
    }
    updateLanguage();
}

// Update Language in UI
function updateLanguage() {
    var langToggle = document.getElementById('langToggle');
    if (langToggle) {
        langToggle.textContent = currentLang === 'ar' ? 'EN' : 'AR';
    }

    var elements = document.querySelectorAll('[data-ar][data-en]');
    for (var i = 0; i < elements.length; i++) {
        var element = elements[i];
        var text = currentLang === 'ar' ? element.getAttribute('data-ar') : element.getAttribute('data-en');
        if (element.tagName === 'INPUT' && element.type !== 'submit' && element.type !== 'button' && element.type !== 'email') {
            if (element.id !== 'citySearch' || element.value === '') {
                element.placeholder = text;
            }
        } else if (element.tagName === 'BUTTON' || element.tagName === 'A') {
            element.textContent = text;
        } else if (element.tagName !== 'INPUT' && element.tagName !== 'TEXTAREA') {
            element.textContent = text;
        }
    }
    
    // Update search input placeholder specifically
    var searchInput = document.getElementById('citySearch');
    if (searchInput) {
        var searchPlaceholder = currentLang === 'ar' ? 'ابحث عن المدينة... / Find your location...' : 'Find your location... / ابحث عن المدينة...';
        if (searchInput.value === '') {
            searchInput.placeholder = searchPlaceholder;
        }
    }
}

// Setup Navigation
function setupNavigation() {
    var navLinks = document.querySelectorAll('[data-page]');
    for (var i = 0; i < navLinks.length; i++) {
        navLinks[i].addEventListener('click', function(e) {
            e.preventDefault();
            var page = this.getAttribute('data-page');
            showPage(page);
        });
    }
}

// Show Page
function showPage(page) {
    var homePage = document.getElementById('homePage');
    var contactPage = document.getElementById('contactPage');
    var navLinks = document.querySelectorAll('.nav-link');

    if (page === 'home') {
        if (homePage) homePage.style.display = 'block';
        if (contactPage) contactPage.style.display = 'none';
    } else if (page === 'contact') {
        if (homePage) homePage.style.display = 'none';
        if (contactPage) contactPage.style.display = 'block';
    }

    // Update active nav link
    for (var i = 0; i < navLinks.length; i++) {
        navLinks[i].classList.remove('active');
        if (navLinks[i].getAttribute('data-page') === page) {
            navLinks[i].classList.add('active');
        }
    }
}

// Handle Search Input
function handleSearchInput(e) {
    var query = e.target.value.trim();
    
    // Clear previous timeout
    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }

    // If query is empty, show default weather
    if (query === '') {
        loadDefaultWeather();
        return;
    }

    // If this is the first character, search immediately
    // Otherwise wait 300ms after user stops typing
    var delay = query.length === 1 ? 100 : 300;
    
    searchTimeout = setTimeout(function() {
        if (query.length > 0) {
            searchWeather(query);
        }
    }, delay);
}

// Perform Search
function performSearch() {
    var searchInput = document.getElementById('citySearch');
    if (searchInput) {
        var query = searchInput.value.trim();
        if (query) {
            searchWeather(query);
        } else {
            loadDefaultWeather();
        }
    }
}

// Search Weather by City
function searchWeather(city) {
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        showError('الرجاء إضافة مفتاح API في ملف main.js / Please add API key in main.js file');
        return;
    }
    
    var url = API_BASE_URL + '/forecast.json?key=' + API_KEY + '&q=' + encodeURIComponent(city) + '&days=3&aqi=no&alerts=no';
    
    showLoading();
    
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                try {
                    var data = JSON.parse(xhr.responseText);
                    displayWeather(data);
                } catch (e) {
                    showError('خطأ في تحليل البيانات / Error parsing data');
                }
            } else {
                try {
                    var error = JSON.parse(xhr.responseText);
                    var errorMsg = error.error ? error.error.message : 'خطأ في جلب البيانات / Error fetching data';
                    showError(errorMsg);
                } catch (e) {
                    showError('خطأ في الاتصال بالخادم / Connection error');
                }
            }
        }
    };
    xhr.onerror = function() {
        showError('خطأ في الاتصال بالخادم / Connection error');
    };
    xhr.send();
}

// Load Default Weather (by user location)
function loadDefaultWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                var lat = position.coords.latitude;
                var lon = position.coords.longitude;
                currentLocation = { lat: lat, lon: lon };
                getWeatherByCoords(lat, lon);
            },
            function(error) {
                // Default to a popular city if geolocation fails
                searchWeather('Cairo');
            }
        );
    } else {
        // Default to a popular city if geolocation is not supported
        searchWeather('Cairo');
    }
}

// Get Weather by Coordinates
function getWeatherByCoords(lat, lon) {
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        showError('الرجاء إضافة مفتاح API في ملف main.js / Please add API key in main.js file');
        return;
    }
    
    var url = API_BASE_URL + '/forecast.json?key=' + API_KEY + '&q=' + lat + ',' + lon + '&days=3&aqi=no&alerts=no';
    
    showLoading();
    
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                try {
                    var data = JSON.parse(xhr.responseText);
                    displayWeather(data);
                } catch (e) {
                    showError('خطأ في تحليل البيانات / Error parsing data');
                }
            } else {
                try {
                    var error = JSON.parse(xhr.responseText);
                    var errorMsg = error.error ? error.error.message : 'خطأ في جلب البيانات / Error fetching data';
                    showError(errorMsg);
                } catch (e) {
                    showError('خطأ في الاتصال بالخادم / Connection error');
                }
            }
        }
    };
    xhr.onerror = function() {
        showError('خطأ في الاتصال بالخادم / Connection error');
    };
    xhr.send();
}

// Display Weather Data
function displayWeather(data) {
    var weatherCards = document.getElementById('weatherCards');
    if (!weatherCards) return;

    weatherCards.innerHTML = '';

    if (!data.forecast || !data.forecast.forecastday) {
        showError('لا توجد بيانات طقس متاحة / No weather data available');
        return;
    }

    var forecastDays = data.forecast.forecastday;
    var location = data.location;
    var currentWeather = data.current; // Current weather data

    for (var i = 0; i < forecastDays.length && i < 3; i++) {
        var day = forecastDays[i];
        var card = createWeatherCard(day, location, i === 0, currentWeather);
        weatherCards.appendChild(card);
    }
}

// Create Weather Card
function createWeatherCard(dayData, location, isActive, currentWeather) {
    var card = document.createElement('div');
    card.className = 'weather-card' + (isActive ? ' active' : '');

    // Parse date string (format: YYYY-MM-DD)
    var dateParts = dayData.date.split('-');
    var date = new Date(parseInt(dateParts[0]), parseInt(dateParts[1]) - 1, parseInt(dateParts[2]));
    var dayName = getDayName(date.getDay());
    var monthName = getMonthName(date.getMonth());
    var dayNumber = date.getDate();

    var currentData = dayData.day;
    var condition = currentData.condition;
    var iconCode = condition.code;
    var isDay = true; // Default to day icon
    var temp = currentData.avgtemp_c;
    var humidity = currentData.avghumidity;
    var windSpeed = currentData.maxwind_kph;
    
    // For the first card (today), use current weather data if available
    if (isActive && currentWeather) {
        condition = currentWeather.condition;
        iconCode = condition.code;
        isDay = currentWeather.is_day === 1;
        temp = currentWeather.temp_c;
        humidity = currentWeather.humidity;
        windSpeed = currentWeather.wind_kph;
    }
    
    var iconClass = getWeatherIcon(iconCode, isDay);

    var cardHTML = '<div class="weather-card-header">';
    cardHTML += '<div>';
    cardHTML += '<div class="weather-day">' + dayName + '</div>';
    cardHTML += '<div class="weather-date">' + dayNumber + ' ' + monthName + '</div>';
    cardHTML += '</div>';
    cardHTML += '</div>';

    if (isActive) {
        cardHTML += '<div class="weather-city">' + location.name + '</div>';
    }

    cardHTML += '<div class="weather-main">';
    if (isActive) {
        cardHTML += '<div class="weather-temp">' + Math.round(temp) + '°C</div>';
    } else {
        cardHTML += '<div class="weather-temp">' + Math.round(currentData.maxtemp_c) + '°C</div>';
        cardHTML += '<div style="font-size: 18px; color: #bfc1c8; margin-top: 5px;">' + Math.round(currentData.mintemp_c) + '°</div>';
    }
    cardHTML += '<div class="weather-icon"><i class="' + iconClass + '"></i></div>';
    cardHTML += '</div>';

    cardHTML += '<div class="weather-condition">' + condition.text + '</div>';

    cardHTML += '<div class="weather-details">';
    cardHTML += '<div class="weather-detail-item">';
    cardHTML += '<i class="fas fa-tint"></i>';
    cardHTML += '<span>' + humidity + '%</span>';
    cardHTML += '</div>';
    cardHTML += '<div class="weather-detail-item">';
    cardHTML += '<i class="fas fa-wind"></i>';
    cardHTML += '<span>' + Math.round(windSpeed) + ' km/h</span>';
    cardHTML += '</div>';
    cardHTML += '<div class="weather-detail-item">';
    cardHTML += '<i class="fas fa-compass"></i>';
    cardHTML += '<span>' + (currentLang === 'ar' ? 'رياح' : 'Wind') + '</span>';
    cardHTML += '</div>';
    cardHTML += '</div>';

    card.innerHTML = cardHTML;
    return card;
}

// Get Day Name
function getDayName(dayIndex) {
    var daysAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var daysEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return currentLang === 'ar' ? daysAr[dayIndex] : daysEn[dayIndex];
}

// Get Month Name
function getMonthName(monthIndex) {
    var monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var monthsEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return currentLang === 'ar' ? monthsAr[monthIndex] : monthsEn[monthIndex];
}

// Get Weather Icon
function getWeatherIcon(code, isDay) {
    // Weather icon mapping based on WeatherAPI condition codes
    if (code === 1000) {
        // Clear
        return isDay ? 'fas fa-sun' : 'fas fa-moon';
    } else if (code === 1003) {
        // Partly cloudy
        return isDay ? 'fas fa-cloud-sun' : 'fas fa-cloud-moon';
    } else if (code >= 1006 && code <= 1030) {
        // Cloudy
        return 'fas fa-cloud';
    } else if (code >= 1063 && code <= 1087) {
        // Rain
        return 'fas fa-cloud-rain';
    } else if (code >= 1114 && code <= 1117) {
        // Snow
        return 'fas fa-snowflake';
    } else if (code >= 1135 && code <= 1147) {
        // Fog/Mist
        return 'fas fa-smog';
    } else if (code >= 1150 && code <= 1201) {
        // Drizzle/Rain
        return 'fas fa-cloud-showers-heavy';
    } else if (code >= 1204 && code <= 1276) {
        // Freezing rain/Snow
        return 'fas fa-snowflake';
    } else if (code >= 1279 && code <= 1282) {
        // Blizzard
        return 'fas fa-snowflake';
    } else {
        return 'fas fa-cloud';
    }
}

// Show Loading
function showLoading() {
    var weatherCards = document.getElementById('weatherCards');
    if (weatherCards) {
        var loadingMsg = currentLang === 'ar' ? 'جاري تحميل بيانات الطقس...' : 'Loading weather data...';
        weatherCards.innerHTML = '<div class="loading-message">' + loadingMsg + '</div>';
    }
}

// Show Error
function showError(message) {
    var weatherCards = document.getElementById('weatherCards');
    if (weatherCards) {
        weatherCards.innerHTML = '<div class="loading-message" style="color: #ff6b6b;">' + message + '</div>';
    }
}

// Handle Subscribe
function handleSubscribe(e) {
    e.preventDefault();
    var emailInput = document.getElementById('subscribeEmail');
    if (emailInput && emailInput.value) {
        var message = currentLang === 'ar' ? 'شكراً للاشتراك!' : 'Thank you for subscribing!';
        alert(message);
        emailInput.value = '';
    }
}

// Handle Login Form Submit
function handleLoginSubmit(e) {
    e.preventDefault();
    var message = currentLang === 'ar' ? 'تم إرسال الرسالة بنجاح!' : 'Message sent successfully!';
    alert(message);
    e.target.reset();
}

