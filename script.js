let appData = null;

document.addEventListener('DOMContentLoaded', () => {
    init();
    updateDateTime();
    setInterval(updateDateTime, 1000);
});

async function loadAppData() {
  try {
    const response = await fetch('data.json');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to load app data:', error);
    return null;
  }
}

async function init() {
    appData = await loadAppData();
    if (!appData) return;

    applyData();

    // Reveal the app
    document.getElementById('app-container').classList.add('loaded');
}

function applyData() {
    if (!appData || !appData.sections) return;

    const settings = appData.sections.app_settings;
    const guestInfo = appData.sections.guest_info;

    // Apply colors
    if (settings) {
        document.documentElement.style.setProperty('--primary', settings.primary_color?.value || '#00b7af');
        document.documentElement.style.setProperty('--dark', settings.dark_color?.value || '#10181f');
        document.documentElement.style.setProperty('--light', settings.light_color?.value || '#ffffff');
        document.documentElement.style.setProperty('--secondary', settings.secondary_color?.value || '#6a7071');

        if (settings.background_image?.value) {
            document.getElementById('background-overlay').style.backgroundImage = `url('${settings.background_image.value}')`;
        }
    }

    // Apply text and images
    if (guestInfo) {
        document.getElementById('hotel-logo-text').innerHTML = (guestInfo.hotel_name?.value || 'HOTEL').replace(' ', '<br>');
        document.getElementById('guest-name').textContent = guestInfo.guest_name?.value || '';
        document.getElementById('weather-location').textContent = guestInfo.location?.value || '';
    }

    // Nav Items
    const navItems = appData.sections.nav_items?.value || [];
    const navContainer = document.getElementById('nav-items');
    navContainer.innerHTML = '';
    navItems.forEach(item => {
        const div = document.createElement('div');
        div.className = `nav-item ${item.active ? 'active' : ''}`;
        div.textContent = item.label;
        navContainer.appendChild(div);
    });

    // TV Guide
    const tvGuide = appData.sections.tv_guide?.value || [];
    document.getElementById('tv-guide-title').textContent = appData.sections.tv_guide?.label || 'TV Guide';
    const tvList = document.getElementById('tv-list');
    tvList.innerHTML = '';
    tvGuide.forEach(item => {
        const div = document.createElement('div');
        div.className = 'tv-item';
        if (item.is_live) div.classList.add('playing');

        div.innerHTML = `
            <span class="channel">${item.channel}</span>
            <span class="show">${item.show}</span>
            <span class="${item.is_live ? 'time-status' : 'time'}">${item.status}</span>
        `;
        tvList.appendChild(div);
    });

    // Attraction
    const attractions = appData.sections.attractions?.value || [];
    if (attractions.length > 0) {
        const attraction = attractions[0];
        document.getElementById('attraction-title').textContent = attraction.title || 'Local Attractions';
        if (attraction.image) document.getElementById('attraction-img').src = attraction.image;
        document.getElementById('attraction-name').textContent = attraction.name || '';
        document.getElementById('attraction-desc').textContent = attraction.description || '';
    } else {
        document.querySelector('.attractions').style.display = 'none';
    }

    // Restaurant
    const restaurants = appData.sections.restaurants?.value || [];
    if (restaurants.length > 0) {
        const restaurant = restaurants[0];
        document.getElementById('restaurant-title').textContent = restaurant.title || 'Nearby Dining';
        if (restaurant.image) document.getElementById('restaurant-img').src = restaurant.image;
        document.getElementById('restaurant-name').textContent = restaurant.name || '';
        document.getElementById('restaurant-desc').textContent = restaurant.description || '';
    } else {
        document.querySelector('.restaurants').style.display = 'none';
    }

    // Room Service
    const roomService = appData.sections.room_service;
    if (roomService) {
        document.getElementById('room-service-title').textContent = roomService.title?.value || 'Room Service';
        if (roomService.image?.value) document.getElementById('room-service-img').src = roomService.image.value;
        document.getElementById('room-service-desc').textContent = roomService.description?.value || '';
        document.getElementById('room-service-button').textContent = roomService.button_label?.value || 'Order Now';
    }

    // Initialize animations and dynamic elements
    updateWeather();
    setInterval(updateWeather, 600000);
    startSubtleAnimations();
    startCycleHighlight();
}

function updateDateTime() {
    const now = new Date();
    const timeOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
    document.getElementById('current-time').textContent = now.toLocaleTimeString('en-US', timeOptions);
    const dateOptions = { weekday: 'long', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', dateOptions);
}

function updateWeather() {
    const temps = [71, 72, 73, 70];
    const randomTemp = temps[Math.floor(Math.random() * temps.length)];
    const unit = (appData && appData.sections && appData.sections.app_settings?.weather_unit?.value) || 'F';
    document.getElementById('weather-temp').textContent = `${randomTemp}°${unit}`;
    document.getElementById('weather-desc').textContent = 'Partly Cloudy';
}

function startSubtleAnimations() {
    const activeNav = document.querySelector('.nav-item.active');
    if (activeNav) {
        activeNav.style.animation = 'pulse 3s infinite ease-in-out';
    }
    if (!document.getElementById('pulse-style')) {
        const style = document.createElement('style');
        style.id = 'pulse-style';
        style.innerHTML = `
            @keyframes pulse {
                0% { transform: translateX(0); opacity: 1; }
                50% { transform: translateX(5px); opacity: 0.8; }
                100% { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
}

function startCycleHighlight() {
    let cycleCounter = 0;
    setInterval(() => {
        cycleCounter++;
        const sections = document.querySelectorAll('.grid-card');
        sections.forEach(s => s.style.borderColor = 'rgba(255, 255, 255, 0.1)');
        if (sections.length > 0) {
            sections[cycleCounter % sections.length].style.borderColor = 'var(--primary)';
        }
    }, 10000);
}