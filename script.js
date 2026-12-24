const L = window.L;

const MAPBOX_TOKEN =
    'pk.eyJ1Ijoia2V2ZXRpaDg2MSIsImEiOiJja2h4MzFxaG8wOW5pMzBsdGZ1NXFoeHh5In0.hw5mLyF4KWalDgcxAWrmuw';
const MAPBOX_TILE_URL = `https://api.mapbox.com/styles/v1/{id}/tiles/{z}/{x}/{y}?access_token=${MAPBOX_TOKEN}`;
const IP_API_BASE = 'https://ipapi.co';
const DEFAULT_ZOOM = 13;
const TOAST_DURATION_MS = 6000;
const IPV4_REGEX =
    /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

const formEl = document.getElementById('search-form');
const ipInputEl = document.getElementById('ip-input');
const searchBtnEl = document.getElementById('search-btn');
const searchErrorEl = document.getElementById('search-error');
const infoCardEl = document.getElementById('info-card');
const ipEl = document.getElementById('ip-info');
const locationEl = document.getElementById('location-info');
const timezoneEl = document.getElementById('timezone-info');
const ispEl = document.getElementById('isp-info');
const toastEl = document.getElementById('toast');
const toastMessageEl = document.getElementById('toast-message');
const toastCloseEl = document.getElementById('toast-close');

let marker = null;
let toastTimer = null;

// Map setup
const map = L.map('map', {
    zoomControl: false,
    attributionControl: false,
});

L.tileLayer(MAPBOX_TILE_URL, {
    id: 'mapbox/streets-v12',
    maxZoom: 18,
    tileSize: 512,
    zoomOffset: -1,
}).addTo(map);

const NativeZoom = L.Control.extend({
    onAdd(mapInstance) {
        const container = document.createElement('div');
        container.className = 'zoom-control leaflet-control';

        const makeButton = (symbol, label, onClick) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'zoom-button';
            btn.textContent = symbol;
            btn.setAttribute('aria-label', label);
            btn.addEventListener('click', onClick);
            return btn;
        };

        container.append(
            makeButton('+', 'Zoom in', () => marker && mapInstance.zoomIn()),
            makeButton('-', 'Zoom out', () => marker && mapInstance.zoomOut())
        );

        L.DomEvent.disableClickPropagation(container);
        L.DomEvent.disableScrollPropagation(container);
        return container;
    },
});

new NativeZoom({ position: 'bottomleft' }).addTo(map);

const locationIcon = L.icon({
    iconUrl: './images/icon-location.svg',
    iconSize: [38, 46],
    iconAnchor: [19, 46],
});

// UI helpers
function setInlineError(message = '') {
    const hasError = Boolean(message);
    searchErrorEl.textContent = message;
    searchErrorEl.hidden = !hasError;
    ipInputEl.classList.toggle('is-invalid', hasError);
    ipInputEl.setAttribute('aria-invalid', String(hasError));
}

function hideToast() {
    clearTimeout(toastTimer);
    toastEl.hidden = true;
    toastMessageEl.textContent = '';
}

function showToast(message) {
    clearTimeout(toastTimer);
    toastMessageEl.textContent = message;
    toastEl.hidden = false;
    toastTimer = setTimeout(hideToast, TOAST_DURATION_MS);
}

function setLoading(isLoading) {
    searchBtnEl.disabled = isLoading;
    infoCardEl.classList.toggle('is-loading', isLoading);
    infoCardEl.setAttribute('aria-busy', String(isLoading));
}

// Validation & rendering
function isValidIP(value) {
    if (IPV4_REGEX.test(value)) {
        return true;
    }
    if (!/^[0-9a-fA-F:.]+$/.test(value) || !value.includes(':')) {
        return false;
    }
    try {
        new URL(`http://[${value}]`);
        return true;
    } catch {
        return false;
    }
}

function renderResults(data) {
    const location = [data.city, data.region, data.country_name].filter(Boolean).join(', ');
    const timezone =
        typeof data.utc_offset === 'string' && /^[+-]\d{4}$/.test(data.utc_offset)
            ? `UTC ${data.utc_offset.slice(0, 3)}:${data.utc_offset.slice(3)}`
            : data.timezone;

    ipEl.textContent = data.ip || 'Unavailable';
    locationEl.textContent = location || 'Unavailable';
    timezoneEl.textContent = timezone || 'Unavailable';
    ispEl.textContent = data.org || data.asn || 'Unavailable';

    if (typeof data.latitude === 'number' && typeof data.longitude === 'number') {
        map.setView([data.latitude, data.longitude], DEFAULT_ZOOM);

        if (!marker) {
            marker = L.marker([data.latitude, data.longitude], {
                icon: locationIcon,
                interactive: false,
                keyboard: false,
                alt: '',
            }).addTo(map);
        } else {
            marker.setLatLng([data.latitude, data.longitude]);
        }
    }
}

async function lookupIP(ipAddress = '', isUserSubmit = false) {
    setLoading(true);
    hideToast();

    const endpoint = ipAddress
        ? `${IP_API_BASE}/${encodeURIComponent(ipAddress)}/json/`
        : `${IP_API_BASE}/json/`;

    try {
        const response = await fetch(endpoint);

        if (response.status === 429) {
            throw new Error('Rate limit reached. Please wait a moment and try again.');
        }

        if (!response.ok) {
            throw new Error('Unable to reach the IP lookup service. Please try again.');
        }

        const data = await response.json();

        if (data.error) {
            throw new Error(data.reason || 'Could not locate that IP address.');
        }

        renderResults(data);

        if (isUserSubmit) {
            formEl.reset();
        }
    } catch (error) {
        const message =
            error instanceof TypeError
                ? 'Network error. Check your connection or disable ad blockers for ipapi.co.'
                : error.message;
        showToast(message);
    } finally {
        setLoading(false);
    }
}

// Events
formEl.addEventListener('submit', (event) => {
    event.preventDefault();
    if (searchBtnEl.disabled) return;

    const value = ipInputEl.value.trim();

    if (!value) {
        setInlineError('Please enter an IPv4 or IPv6 address.');
        ipInputEl.focus();
        return;
    }

    if (!isValidIP(value)) {
        setInlineError('Enter a valid IPv4 or IPv6 address (for example, 8.8.8.8).');
        ipInputEl.focus();
        return;
    }

    setInlineError();
    lookupIP(value, true);
});

ipInputEl.addEventListener('input', () => {
    if (!searchErrorEl.hidden) {
        setInlineError();
    }
});

toastCloseEl.addEventListener('click', hideToast);

// Initial load
lookupIP();