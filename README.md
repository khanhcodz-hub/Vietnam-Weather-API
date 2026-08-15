# Vietnam Weather Portal

Website tra cứu thời tiết cho các tỉnh, thành Việt Nam. Giao diện tĩnh có thể
được đưa lên GitHub Pages; dữ liệu thời tiết luôn đi qua Flask API để dùng
SQLite cache thật.

## Kiến trúc

```text
GitHub Pages Frontend (index.html, app.js)
                ↓
Flask REST API (/api/weather?province=ha-noi)
                ↓
requests-cache (30 phút)
                ↓
weather_cache.sqlite
                ↓
Open-Meteo API
```

`app.js` chỉ có một biến cấu hình backend:

```js
const API_BASE_URL = 'http://127.0.0.1:8000';
```

Khi deploy frontend lên GitHub Pages, thay giá trị này bằng URL HTTPS công khai
của backend Flask. Không cần, và không nên, gọi Open-Meteo trực tiếp từ browser.

## Chạy local

Tạo môi trường và cài thư viện (nếu chưa có):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Chạy Flask API:

```powershell
python weather_api.py
```

API lắng nghe tại `http://127.0.0.1:8000`. Mở `index.html` bằng Live Server
hoặc một static server của VS Code; frontend sẽ gọi Flask qua CORS.

## Production (Render)

Render phải cài dependencies từ `requirements.txt` và dùng start command sau:

```text
gunicorn weather_api:app
```

Không dùng `python weather_api.py` làm start command production. Sau khi Render
cấp URL HTTPS cho service, thay `API_BASE_URL` trong `app.js` bằng URL đó rồi
deploy lại frontend GitHub Pages. Lưu ý: filesystem của Render có thể là tạm
thời, nên `weather_cache.sqlite` sẽ được tạo lại khi instance khởi động lại;
cache vẫn hoạt động trong suốt vòng đời instance.

## API

```text
GET /                         # trạng thái API
GET /api/weather?province=ha-noi
```

Response thành công có dạng:

```json
{
  "success": true,
  "province": "ha-noi",
  "data": { "current": {}, "hourly": {}, "daily": {} }
}
```

Mã tỉnh không hợp lệ trả `400`, lỗi gọi Open-Meteo trả `502`, và lỗi không dự
kiến trả `500`. Cache SQLite nằm tại `weather_cache.sqlite`, với
`CACHE_EXPIRE = 1800` giây (30 phút).

## Benchmark

```powershell
python benchmark.py
```

Benchmark gọi Open-Meteo trực tiếp 100 lần cho phần **WITHOUT cache**, sau đó
làm ấm và đo 100 cache hit bằng cùng `requests-cache`/SQLite cho phần
**WITH cache**. Mỗi request có timeout 10 giây; số thành công, thất bại, tổng
thời gian, trung bình và tốc độ cải thiện đều được in ra.

## AI Voice Weather Assistant

Giao diện có nút microphone cạnh ô tìm kiếm. Voice pipeline dùng audio thật:

```text
Microphone → Whisper STT → nhận diện tỉnh → Render Weather API → câu trả lời tiếng Việt → Edge TTS → speaker
```

Voice service nằm trong `voice_backend/` và không thay thế Weather API hiện tại.
Nó cung cấp `POST /api/transcribe` (faster-whisper) và `POST /api/tts`
(Edge TTS, giọng `vi-VN-HoaiMyNeural`). Chạy local:

```powershell
python -m venv .voice-venv
.\.voice-venv\Scripts\Activate.ps1
pip install -r voice_backend/requirements.txt
python voice_backend/app.py
```

Sau đó đặt `window.VOICE_API_URL = 'http://127.0.0.1:8100'` trong
`voice-config.js`. Frontend GitHub Pages để trống giá trị này cho đến khi có
voice service HTTPS riêng. Whisper model mặc định là `tiny` và được tải ở lần
STT đầu tiên; đặt `WHISPER_MODEL=small` nếu máy đủ mạnh. Microphone/Whisper/TTS
không dùng dữ liệu giả. Nếu người dùng từ chối microphone, không nói tên tỉnh,
API lỗi hoặc TTS lỗi, giao diện hiển thị thông báo và không làm website crash.
