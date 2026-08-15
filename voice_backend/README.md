# Local AI Voice Weather Service

Đây là voice service riêng cho Whisper Speech-to-Text và Edge TTS. Không thay
đổi Weather API trên Render.

## Cài đặt

```powershell
python -m venv .voice-venv
.\.voice-venv\Scripts\Activate.ps1
pip install -r voice_backend/requirements.txt
```

`faster-whisper` sẽ tải model thật ở lần gọi STT đầu tiên. Mặc định dùng model
`tiny` để phù hợp máy local; có thể chọn `WHISPER_MODEL=small` nếu máy đủ mạnh.
Whisper cần xử lý audio thực, không có transcript giả.

## Chạy

```powershell
python voice_backend/app.py
```

Voice service chạy tại `http://127.0.0.1:8100`, gồm:

```text
GET  /                 health
POST /api/transcribe   multipart field: audio
POST /api/tts          JSON: {"text": "..."}
```

Để bật microphone trên frontend local, đặt `window.VOICE_API_URL =
'http://127.0.0.1:8100'` trước khi tải `app.js` (hoặc thay cấu hình
`VOICE_API_URL` trong app.js khi phát triển local). GitHub Pages hiện để trống
cấu hình này vì chưa có voice service public.

## Production limitation

GitHub Pages không chạy Python và Render Weather API hiện tại không nên tải
Whisper model nặng. Muốn bật voice trên production cần deploy voice service
riêng trên một máy/container có đủ CPU/RAM, sau đó cấu hình `VOICE_API_URL`
HTTPS. Không đưa API key hay secret vào frontend.
