/**
 * Việt Nam Weather Application Main Logic (Bulletproof Version)
 * Integrates Open-Meteo live API with 63 Vietnam provinces & local fallback protection.
 */

// State Management
// Change this single value after deploying the Flask service. GitHub Pages
// cannot host the Python backend itself, so it needs the public backend URL.
const API_BASE_URL = 'https://vietnam-weather-api.onrender.com';
// Optional local voice service. Keep empty on GitHub Pages until a Whisper/
// Edge TTS service is deployed; local development can set window.VOICE_API_URL.
const VOICE_API_URL = (typeof window !== 'undefined' && window.VOICE_API_URL) || '';

let currentSelectedProvince = null;
let favoriteProvinces = [];
let activeRegionFilter = 'all';
let weatherDataCache = new Map();
let voiceRecorder = null;
let voiceChunks = [];
let voiceAudio = null;
let voiceAnswerText = '';

function getProvincesList() {
    if (typeof window !== 'undefined' && window.VIETNAM_PROVINCES) {
        return window.VIETNAM_PROVINCES;
    }
    if (typeof VIETNAM_PROVINCES !== 'undefined') {
        return VIETNAM_PROVINCES;
    }
    return [];
}

// SVG Icons Generator
function getWeatherIcon(code, isDay = 1) {
    if (code === 0) { // Clear sky
        return isDay ? `
            <svg class="weather-svg" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="14" fill="url(#sunGrad)"/>
                <g stroke="#fde047" stroke-width="3" stroke-linecap="round">
                    <line x1="32" y1="6" x2="32" y2="12"/><line x1="32" y1="52" x2="32" y2="58"/>
                    <line x1="6" y1="32" x2="12" y2="32"/><line x1="52" y1="32" x2="58" y2="32"/>
                    <line x1="13.6" y1="13.6" x2="17.8" y2="17.8"/><line x1="46.2" y1="46.2" x2="50.4" y2="50.4"/>
                    <line x1="13.6" y1="50.4" x2="17.8" y2="46.2"/><line x1="46.2" y1="17.8" x2="50.4" y2="13.6"/>
                </g>
                <defs><linearGradient id="sunGrad" x1="18" y1="18" x2="46" y2="46"><stop stop-color="#fde047"/><stop offset="1" stop-color="#f97316"/></linearGradient></defs>
            </svg>` : `
            <svg class="weather-svg" viewBox="0 0 64 64" fill="none">
                <path d="M42 16A18 18 0 0 1 20 46A20 20 0 1 0 42 16Z" fill="url(#moonGrad)"/>
                <circle cx="44" cy="18" r="1.5" fill="#e2e8f0"/><circle cx="50" cy="28" r="1" fill="#e2e8f0"/><circle cx="38" cy="36" r="1.5" fill="#e2e8f0"/>
                <defs><linearGradient id="moonGrad" x1="16" y1="16" x2="48" y2="48"><stop stop-color="#c084fc"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>
            </svg>`;
    }
    
    if (code >= 1 && code <= 3) { // Partly cloudy / Overcast
        return `
            <svg class="weather-svg" viewBox="0 0 64 64" fill="none">
                <circle cx="26" cy="24" r="10" fill="#fde047"/>
                <path d="M46 48H22a12 12 0 0 1-1.7-23.9A15 15 0 0 1 48.5 28A10 10 0 0 1 46 48Z" fill="url(#cloudGrad)" opacity="0.95"/>
                <defs><linearGradient id="cloudGrad" x1="15" y1="20" x2="50" y2="48"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient></defs>
            </svg>`;
    }
    
    if (code === 45 || code === 48) { // Fog
        return `
            <svg class="weather-svg" viewBox="0 0 64 64" fill="none">
                <g stroke="#94a3b8" stroke-width="4" stroke-linecap="round">
                    <line x1="14" y1="24" x2="50" y2="24"/><line x1="10" y1="32" x2="54" y2="32"/><line x1="18" y1="40" x2="46" y2="40"/>
                </g>
            </svg>`;
    }

    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) { // Rain / Shower
        return `
            <svg class="weather-svg" viewBox="0 0 64 64" fill="none">
                <path d="M46 38H22a12 12 0 0 1-1.7-23.9A15 15 0 0 1 48.5 18A10 10 0 0 1 46 38Z" fill="url(#cloudRainGrad)"/>
                <g stroke="#38bdf8" stroke-width="3" stroke-linecap="round">
                    <line x1="22" y1="44" x2="18" y2="54"/><line x1="32" y1="44" x2="28" y2="54"/><line x1="42" y1="44" x2="38" y2="54"/>
                </g>
                <defs><linearGradient id="cloudRainGrad" x1="15" y1="10" x2="50" y2="38"><stop stop-color="#94a3b8"/><stop offset="1" stop-color="#475569"/></linearGradient></defs>
            </svg>`;
    }

    if (code >= 95) { // Thunderstorm
        return `
            <svg class="weather-svg" viewBox="0 0 64 64" fill="none">
                <path d="M46 36H22a12 12 0 0 1-1.7-23.9A15 15 0 0 1 48.5 16A10 10 0 0 1 46 36Z" fill="#334155"/>
                <polygon points="34,36 26,48 33,48 29,58 40,44 33,44" fill="#fde047"/>
            </svg>`;
    }

    return `
        <svg class="weather-svg" viewBox="0 0 64 64" fill="none">
            <path d="M46 38H22a12 12 0 0 1-1.7-23.9A15 15 0 0 1 48.5 18A10 10 0 0 1 46 38Z" fill="#e2e8f0"/>
            <circle cx="22" cy="48" r="2" fill="#93c5fd"/><circle cx="32" cy="50" r="2" fill="#93c5fd"/><circle cx="42" cy="48" r="2" fill="#93c5fd"/>
        </svg>`;
}

// Convert WMO Code to Vietnamese Text
function getWmoText(code) {
    const WMO_MAP = {
        0: "Quang mây, nắng đẹp",
        1: "Hầu như quang mây",
        2: "Mây rải rác",
        3: "Nhiều mây, âm u",
        45: "Sương mù nhẹ",
        48: "Sương mù dày",
        51: "Mưa phun nhẹ",
        53: "Mưa phun vừa",
        55: "Mưa phun dày",
        61: "Mưa nhẹ",
        63: "Mưa vừa",
        65: "Mưa to",
        80: "Mưa rào nhẹ",
        81: "Mưa rào vừa",
        82: "Mưa rào rất to",
        95: "Mưa dông, sấm sét"
    };
    return WMO_MAP[code] || "Trời nhiều mây";
}

function getThemeClass(code, isDay) {
    if (code === 0) return isDay ? 'theme-clear-day' : 'theme-clear-night';
    if (code >= 1 && code <= 3) return 'theme-clouds';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'theme-rain';
    if (code >= 95) return 'theme-thunder';
    return 'theme-clouds';
}

function normalizeVoiceText(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/gi, 'd')
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function findProvinceFromVoiceText(text) {
    const normalized = normalizeVoiceText(text);
    if (!normalized) return null;

    const aliases = {
        'ha noi': 'ha-noi', 'hanoi': 'ha-noi',
        'tp hcm': 'tp-hcm', 'tphcm': 'tp-hcm', 'ho chi minh': 'tp-hcm',
        'thanh pho ho chi minh': 'tp-hcm', 'sai gon': 'tp-hcm',
        'da nang': 'da-nang', 'hai phong': 'hai-phong',
        'can tho': 'can-tho', 'da lat': 'lam-dong', 'nha trang': 'khanh-hoa',
        'hue': 'thua-thien-hue', 'phu quoc': 'kien-giang'
    };
    const aliasMatches = Object.keys(aliases)
        .sort((a, b) => b.length - a.length)
        .find(alias => normalized.includes(alias));
    const provinces = getProvincesList();
    const id = aliasMatches ? aliases[aliasMatches] : provinces
        .map(province => ({ province, name: normalizeVoiceText(province.name) }))
        .sort((a, b) => b.name.length - a.name.length)
        .find(item => item.name && normalized.includes(item.name))?.province.id;
    return provinces.find(province => province.id === id) || null;
}

function setVoiceStatus(message, state = '') {
    const status = document.getElementById('voice-status');
    const button = document.getElementById('voice-button');
    if (status) status.textContent = message;
    if (button) button.classList.toggle('is-recording', state === 'recording');
}

function setVoiceFeedback(transcript = '', answer = '') {
    const transcriptNode = document.getElementById('voice-transcript');
    const answerNode = document.getElementById('voice-answer');
    if (transcriptNode) transcriptNode.textContent = transcript ? `Bạn nói: ${transcript}` : '';
    if (answerNode) answerNode.textContent = answer;
}

function buildWeatherVoiceAnswer(province, data) {
    const current = data && data.current;
    if (!current || typeof current.temperature_2m !== 'number') {
        throw new Error('Dữ liệu thời tiết không đầy đủ.');
    }
    const parts = [`Hiện tại ở ${province.name}, nhiệt độ là ${Math.round(current.temperature_2m)} độ C`];
    if (typeof current.relative_humidity_2m === 'number') parts.push(`độ ẩm ${Math.round(current.relative_humidity_2m)}%`);
    if (typeof current.weather_code === 'number') parts.push(`trạng thái ${getWmoText(current.weather_code).toLowerCase()}`);
    return `${parts.join(', ')}.`;
}

async function requestVoiceTts(text) {
    if (!VOICE_API_URL) throw new Error('Voice service chưa được cấu hình.');
    const response = await fetch(`${VOICE_API_URL.replace(/\/$/, '')}/api/tts`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
    });
    if (!response.ok) throw new Error(`TTS HTTP ${response.status}`);
    return response.blob();
}

async function speakVoiceAnswer(text) {
    const replay = document.getElementById('voice-replay');
    if (replay) replay.hidden = false;
    voiceAnswerText = text;
    const audioBlob = await requestVoiceTts(text);
    if (voiceAudio) voiceAudio.pause();
    voiceAudio = new Audio(URL.createObjectURL(audioBlob));
    await voiceAudio.play();
}

async function handleVoiceRecording(blob) {
    if (!VOICE_API_URL) {
        setVoiceStatus('Voice service chưa cấu hình (xem hướng dẫn local).');
        return;
    }
    setVoiceStatus('⏳ Đang xử lý...');
    try {
        const form = new FormData();
        form.append('audio', blob, 'weather-question.webm');
        const response = await fetch(`${VOICE_API_URL.replace(/\/$/, '')}/api/transcribe`, { method: 'POST', body: form });
        const payload = await response.json();
        if (!response.ok || !payload.text) throw new Error(payload.error || `Whisper HTTP ${response.status}`);
        setVoiceFeedback(payload.text);
        const province = findProvinceFromVoiceText(payload.text);
        if (!province) {
            setVoiceStatus('Bạn muốn hỏi thời tiết ở tỉnh hoặc thành phố nào?');
            return;
        }
        setVoiceStatus(`Đang lấy thời tiết ${province.name}...`);
        await loadProvinceWeather(province);
        const data = await fetchWeatherData(province.id);
        const answer = buildWeatherVoiceAnswer(province, data);
        setVoiceFeedback(payload.text, answer);
        setVoiceStatus('Đã có câu trả lời.');
        try {
            await speakVoiceAnswer(answer);
        } catch (ttsError) {
            console.error(ttsError);
            setVoiceStatus('Đã hiển thị kết quả; không thể phát âm thanh.');
        }
    } catch (error) {
        console.error(error);
        setVoiceStatus(`Không thể xử lý giọng nói: ${error.message}`);
    }
}

async function startVoiceRecording() {
    if (!navigator.mediaDevices || !window.MediaRecorder) {
        setVoiceStatus('Trình duyệt không hỗ trợ microphone.');
        return;
    }
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        voiceChunks = [];
        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : '';
        const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
        voiceRecorder = recorder;
        recorder.addEventListener('dataavailable', event => { if (event.data.size) voiceChunks.push(event.data); });
        recorder.addEventListener('stop', async () => {
            stream.getTracks().forEach(track => track.stop());
            const blob = new Blob(voiceChunks, { type: recorder.mimeType || 'audio/webm' });
            voiceRecorder = null;
            if (!blob.size) { setVoiceStatus('Không thu được âm thanh.'); return; }
            await handleVoiceRecording(blob);
        }, { once: true });
        recorder.start();
        setVoiceFeedback('', '');
        setVoiceStatus('🔴 Đang nghe...', 'recording');
    } catch (error) {
        setVoiceStatus(error.name === 'NotAllowedError' ? 'Microphone đã bị từ chối.' : 'Không thể mở microphone.');
    }
}

function stopVoiceRecording() {
    if (voiceRecorder && voiceRecorder.state === 'recording') {
        voiceRecorder.stop();
        setVoiceStatus('⏳ Đang xử lý...');
    }
}

function setupVoiceAssistant() {
    const button = document.getElementById('voice-button');
    const replay = document.getElementById('voice-replay');
    if (!button) return;
    button.addEventListener('click', () => {
        if (voiceRecorder && voiceRecorder.state === 'recording') stopVoiceRecording();
        else startVoiceRecording();
    });
    if (replay) replay.addEventListener('click', async () => {
        if (!voiceAnswerText) return;
        try { await speakVoiceAnswer(voiceAnswerText); }
        catch (error) { setVoiceStatus('Không thể phát lại câu trả lời.'); }
    });
}

// Fetch real weather through Flask; SQLite caching belongs exclusively to the backend.
async function fetchWeatherData(provinceId) {
    const cacheKey = provinceId;
    const cached = weatherDataCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp < 600000)) {
        return cached.data;
    }

    const url = `${API_BASE_URL}/api/weather?province=${encodeURIComponent(provinceId)}`;

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2500); // 2.5s timeout

        const response = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);

        const payload = await response.json();
        if (!response.ok || !payload.success) throw new Error(payload.error || `HTTP ${response.status}`);
        const data = payload.data;
        weatherDataCache.set(cacheKey, { timestamp: Date.now(), data });
        return data;
    } catch (err) {
        throw new Error(`Không thể tải dữ liệu thời tiết: ${err.message}`);
    }
}

// Main App Controller
async function loadProvinceWeather(province) {
    if (!province) return;
    currentSelectedProvince = province;
    document.title = `Thời tiết ${province.name} - Xem Thời Tiết Việt Nam`;

    document.querySelectorAll('.province-card').forEach(card => {
        card.classList.toggle('active-selected', card.dataset.id === province.id);
    });

    try {
        const data = await fetchWeatherData(province.id);
        renderHeroWeather(data, province);
        renderHourlyForecast(data.hourly, data.current);
        renderMetricsGrid(data.current, data.daily);
        renderDailyForecast(data.daily);
        document.body.className = getThemeClass(data.current.weather_code, data.current.is_day);
    } catch (error) {
        console.error(error);
        const container = document.getElementById('hero-weather-container');
        if (container) container.innerHTML = `<div class="glass-card hero-weather-card"><p>${error.message}</p></div>`;
    }
}

// Render Hero Section
function renderHeroWeather(data, province) {
    const current = data.current;
    const isFav = favoriteProvinces.includes(province.id);

    const regionNames = {
        'bac-bo': 'Miền Bắc (Bắc Bộ)',
        'trung-bo': 'Miền Trung (Trung Bộ)',
        'nam-bo': 'Miền Nam (Nam Bộ)'
    };

    const heroContainer = document.getElementById('hero-weather-container');
    if (!heroContainer) return;

    heroContainer.innerHTML = `
        <div class="glass-card hero-weather-card">
            <div class="hero-top">
                <div class="location-info">
                    <h2>${province.name}</h2>
                    <div class="location-region">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                        </svg>
                        ${regionNames[province.region] || 'Việt Nam'} (Tọa độ: ${province.lat.toFixed(2)}°, ${province.lon.toFixed(2)}°)
                    </div>
                </div>
                <button class="btn-favorite ${isFav ? 'active' : ''}" onclick="toggleFavorite('${province.id}')" title="Thêm vào yêu thích">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                    </svg>
                </button>
            </div>

            <div class="hero-center">
                <div class="temp-display">
                    <span class="temp-value">${Math.round(current.temperature_2m)}</span>
                    <span class="temp-unit">°C</span>
                </div>
                <div class="weather-condition-box">
                    <div class="weather-icon-large">
                        ${getWeatherIcon(current.weather_code, current.is_day)}
                    </div>
                    <div class="condition-text-group">
                        <span class="condition-name">${getWmoText(current.weather_code)}</span>
                        <span class="temp-feels-like">Cảm giác như ${Math.round(current.apparent_temperature)}°C</span>
                    </div>
                </div>
            </div>

            <div class="hero-bottom">
                <div class="update-time">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                    </svg>
                    Cập nhật mới nhất: ${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                </div>
                <div>Độ ẩm: ${current.relative_humidity_2m}% | Gió: ${Math.round(current.wind_speed_10m)} km/h</div>
            </div>
        </div>
    `;
}

// Render Hourly Forecast Slider
function renderHourlyForecast(hourly, current) {
    const hourlyScroll = document.getElementById('hourly-scroll-list');
    if (!hourlyScroll) return;

    // `hourly` begins at midnight, whereas `current` is Open-Meteo's latest
    // observation/model update. Render it separately so “Bây giờ” is accurate.
    const currentTime = new Date(current.time);
    const currentHourIndex = hourly.time.findIndex(time => new Date(time) >= currentTime);
    const nextHourIndex = currentHourIndex === -1 ? 0 : currentHourIndex + 1;
    const currentHourlyIndex = currentHourIndex === -1
        ? 0
        : (new Date(hourly.time[currentHourIndex]).getTime() === currentTime.getTime()
            ? currentHourIndex
            : Math.max(0, currentHourIndex - 1));
    const currentPop = hourly.precipitation_probability
        ? hourly.precipitation_probability[currentHourlyIndex]
        : 0;

    let html = `
        <div class="hourly-card active">
            <span class="hourly-time">Bây giờ</span>
            <div class="hourly-icon">${getWeatherIcon(current.weather_code, current.is_day)}</div>
            <span class="hourly-temp">${Math.round(current.temperature_2m)}°C</span>
            ${currentPop > 10 ? `<span class="hourly-pop">💧${currentPop}%</span>` : ''}
        </div>
    `;

    for (let i = nextHourIndex; i < hourly.time.length && i < nextHourIndex + 23; i++) {
        const timeStr = new Date(hourly.time[i]).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        const temp = Math.round(hourly.temperature_2m[i]);
        const code = hourly.weather_code[i];
        const pop = hourly.precipitation_probability ? hourly.precipitation_probability[i] : 0;

        html += `
            <div class="hourly-card">
                <span class="hourly-time">${timeStr}</span>
                <div class="hourly-icon">${getWeatherIcon(code, 1)}</div>
                <span class="hourly-temp">${temp}°C</span>
                ${pop > 10 ? `<span class="hourly-pop">💧${pop}%</span>` : ''}
            </div>
        `;
    }
    hourlyScroll.innerHTML = html;
}

// Render Detailed Parameters Metrics Grid
function renderMetricsGrid(current, daily) {
    const grid = document.getElementById('metrics-grid-container');
    if (!grid) return;

    const uv = current.uv_index !== undefined ? current.uv_index.toFixed(1) : (daily.uv_index_max ? daily.uv_index_max[0].toFixed(1) : "5.0");
    let uvLabel = "Thấp";
    if (uv >= 3) uvLabel = "Vừa";
    if (uv >= 6) uvLabel = "Cao";
    if (uv >= 8) uvLabel = "Rất cao";

    const sunrise = daily.sunrise && daily.sunrise[0] ? new Date(daily.sunrise[0]).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '05:45';
    const sunset = daily.sunset && daily.sunset[0] ? new Date(daily.sunset[0]).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '18:15';

    grid.innerHTML = `
        <div class="glass-card metric-card">
            <div class="metric-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <div class="metric-info">
                <span class="metric-label">Độ Ẩm</span>
                <span class="metric-value">${current.relative_humidity_2m}%</span>
            </div>
        </div>

        <div class="glass-card metric-card">
            <div class="metric-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/></svg>
            </div>
            <div class="metric-info">
                <span class="metric-label">Tốc Độ Gió</span>
                <span class="metric-value">${Math.round(current.wind_speed_10m)} km/h</span>
            </div>
        </div>

        <div class="glass-card metric-card">
            <div class="metric-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
            </div>
            <div class="metric-info">
                <span class="metric-label">Chỉ Số UV</span>
                <span class="metric-value">${uv}</span>
                <span class="metric-sub">${uvLabel}</span>
            </div>
        </div>

        <div class="glass-card metric-card">
            <div class="metric-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>
            </div>
            <div class="metric-info">
                <span class="metric-label">Áp Suất</span>
                <span class="metric-value">${Math.round(current.surface_pressure || 1012)} hPa</span>
            </div>
        </div>

        <div class="glass-card metric-card">
            <div class="metric-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 18a5 5 0 0 0-10 0M12 2v7M4.93 10.93l1.41 1.41M19.07 10.93l-1.41 1.41"/></svg>
            </div>
            <div class="metric-info">
                <span class="metric-label">Bình Minh</span>
                <span class="metric-value">${sunrise}</span>
            </div>
        </div>

        <div class="glass-card metric-card">
            <div class="metric-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 18a5 5 0 0 0-10 0M12 9v7M4.93 10.93l1.41 1.41M19.07 10.93l-1.41 1.41"/></svg>
            </div>
            <div class="metric-info">
                <span class="metric-label">Hoàng Hôn</span>
                <span class="metric-value">${sunset}</span>
            </div>
        </div>
    `;
}

// Render 7-Day Daily Forecast
function renderDailyForecast(daily) {
    const list = document.getElementById('daily-forecast-list');
    if (!list) return;

    let html = '';
    const dayNames = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

    for (let i = 0; i < daily.time.length && i < 7; i++) {
        const dateObj = new Date(daily.time[i]);
        const dayName = i === 0 ? 'Hôm nay' : dayNames[dateObj.getDay()];
        const dateStr = `${dateObj.getDate()}/${dateObj.getMonth() + 1}`;
        const maxTemp = Math.round(daily.temperature_2m_max[i]);
        const minTemp = Math.round(daily.temperature_2m_min[i]);
        const code = daily.weather_code[i];

        html += `
            <div class="daily-row">
                <div class="daily-date">
                    <div class="daily-day-name">${dayName}</div>
                    <div class="daily-subdate">${dateStr}</div>
                </div>
                <div class="daily-condition">
                    <div class="daily-icon">${getWeatherIcon(code, 1)}</div>
                    <span class="daily-desc">${getWmoText(code)}</span>
                </div>
                <div class="daily-temp-range">
                    <span class="temp-min">${minTemp}°</span>
                    <div class="temp-bar-wrapper">
                        <div class="temp-bar-fill" style="width: ${Math.min(100, Math.max(20, ((maxTemp - minTemp) / 15) * 100))}%"></div>
                    </div>
                    <span class="temp-max">${maxTemp}°</span>
                </div>
            </div>
        `;
    }
    list.innerHTML = html;
}

// Province Overview Grid Renderer
function renderProvincesOverview() {
    const grid = document.getElementById('provinces-grid');
    if (!grid) return;

    const provinces = getProvincesList();
    const searchInput = document.getElementById('search-input');
    const queryStr = searchInput ? searchInput.value : '';
    const normalizedQuery = removeVietnameseTones(queryStr);

    let filtered = provinces.filter(p => {
        const matchesRegion = activeRegionFilter === 'all' || p.region === activeRegionFilter;
        const normalizedName = removeVietnameseTones(p.name);
        const matchesSearch = normalizedName.includes(normalizedQuery);
        return matchesRegion && matchesSearch;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="empty-favorites" style="grid-column: 1 / -1;">Không tìm thấy tỉnh thành phù hợp với từ khóa "${queryStr}".</div>`;
        return;
    }

    grid.innerHTML = filtered.map(p => {
        const isFav = favoriteProvinces.includes(p.id);
        const isSelected = currentSelectedProvince && p.id === currentSelectedProvince.id;
        const estTemp = Math.round(34 - (p.lat - 10) * 0.5);

        return `
            <div class="province-card ${isSelected ? 'active-selected' : ''}" data-id="${p.id}" onclick="selectProvinceById('${p.id}')">
                <div class="prov-card-header">
                    <div>
                        <div class="prov-name">${p.name}</div>
                        <div class="prov-region-tag">${p.region === 'bac-bo' ? 'Bắc Bộ' : p.region === 'trung-bo' ? 'Trung Bộ' : 'Nam Bộ'}</div>
                    </div>
                    <button class="btn-favorite ${isFav ? 'active' : ''}" style="width:28px; height:28px;" onclick="event.stopPropagation(); toggleFavorite('${p.id}')">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                        </svg>
                    </button>
                </div>
                <div class="prov-card-body">
                    <div class="prov-temp" id="prov-temp-${p.id}">${estTemp}°C</div>
                    <div class="prov-icon" id="prov-icon-${p.id}">${getWeatherIcon(0, 1)}</div>
                </div>
                <div class="prov-card-footer">
                    <span id="prov-desc-${p.id}">Quang mây</span>
                    <span>Độ ẩm: 75%</span>
                </div>
            </div>
        `;
    }).join('');
}

// Select Province by ID
function selectProvinceById(id) {
    const provinces = getProvincesList();
    const prov = provinces.find(p => p.id === id);
    if (prov) {
        loadProvinceWeather(prov);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Favorite Management
function toggleFavorite(id) {
    if (favoriteProvinces.includes(id)) {
        favoriteProvinces = favoriteProvinces.filter(favId => favId !== id);
    } else {
        favoriteProvinces.push(id);
    }
    try {
        localStorage.setItem('vn_weather_favorites', JSON.stringify(favoriteProvinces));
    } catch(e) {}
    
    if (currentSelectedProvince) {
        loadProvinceWeather(currentSelectedProvince);
    }
    renderFavoritesList();
    renderProvincesOverview();
}

function renderFavoritesList() {
    const list = document.getElementById('favorites-list');
    if (!list) return;

    if (favoriteProvinces.length === 0) {
        list.innerHTML = `<div class="empty-favorites">Chưa có tỉnh thành yêu thích. Nhấp biểu tượng ❤️ để đánh dấu.</div>`;
        return;
    }

    const provinces = getProvincesList();
    const favProvincesObj = favoriteProvinces.map(id => provinces.find(p => p.id === id)).filter(Boolean);
    
    list.innerHTML = favProvincesObj.map(p => `
        <div class="daily-row" style="cursor: pointer;" onclick="selectProvinceById('${p.id}')">
            <div>
                <div class="daily-day-name">${p.name}</div>
                <div class="daily-subdate">${p.region === 'bac-bo' ? 'Bắc Bộ' : p.region === 'trung-bo' ? 'Trung Bộ' : 'Nam Bộ'}</div>
            </div>
            <button class="btn-favorite active" style="width:28px; height:28px;" onclick="event.stopPropagation(); toggleFavorite('${p.id}')">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" stroke="currentColor" stroke-width="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
            </button>
        </div>
    `).join('');
}

// Handle Autocomplete Search Dropdown
function setupSearchAutocomplete() {
    const input = document.getElementById('search-input');
    const dropdown = document.getElementById('search-dropdown');
    if (!input || !dropdown) return;

    input.addEventListener('input', () => {
        const query = removeVietnameseTones(input.value);
        renderProvincesOverview();

        if (!query) {
            dropdown.classList.remove('active');
            return;
        }

        const provinces = getProvincesList();
        const matches = provinces.filter(p => 
            removeVietnameseTones(p.name).includes(query)
        ).slice(0, 6);

        if (matches.length > 0) {
            dropdown.innerHTML = matches.map(p => `
                <div class="search-item" onclick="selectProvinceById('${p.id}'); document.getElementById('search-dropdown').classList.remove('active');">
                    <span class="search-item-name">${p.name}</span>
                    <span class="search-item-region">${p.region === 'bac-bo' ? 'Bắc Bộ' : p.region === 'trung-bo' ? 'Trung Bộ' : 'Nam Bộ'}</span>
                </div>
            `).join('');
            dropdown.classList.add('active');
        } else {
            dropdown.classList.remove('active');
        }
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-box')) {
            dropdown.classList.remove('active');
        }
    });
}

// Region Filter Buttons
function setupRegionFilters() {
    const buttons = document.querySelectorAll('.region-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeRegionFilter = btn.dataset.region;
            renderProvincesOverview();
        });
    });
}

// Bulletproof App Initialization
let isAppInitialized = false;
async function initApp() {
    if (isAppInitialized) return;
    isAppInitialized = true;

    try {
        favoriteProvinces = JSON.parse(localStorage.getItem('vn_weather_favorites') || '["ha-noi", "tp-hcm", "da-nang"]');
    } catch(e) {
        favoriteProvinces = ["ha-noi", "tp-hcm", "da-nang"];
    }

    const provinces = getProvincesList();
    currentSelectedProvince = provinces[0] || { id: "ha-noi", name: "Hà Nội", region: "bac-bo", lat: 21.0285, lon: 105.8542 };

    setupSearchAutocomplete();
    setupVoiceAssistant();
    setupRegionFilters();
    renderFavoritesList();
    renderProvincesOverview();

    await loadProvinceWeather(currentSelectedProvince);
}

// Trigger initialization on all possible ready signals
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
window.addEventListener('load', initApp);
