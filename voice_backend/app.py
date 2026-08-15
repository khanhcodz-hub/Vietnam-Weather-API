"""Local Whisper STT + Edge TTS service for the Vietnam Weather frontend.

This service is intentionally separate from the production Weather API. It is
designed for local development because Whisper model inference is not suitable
for the current Render Free weather service.
"""

import asyncio
import os
import tempfile
from pathlib import Path

from flask import Flask, after_this_request, jsonify, request, send_file
from flask_cors import CORS

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024
CORS(app)

_whisper_model = None


def get_whisper_model():
    """Load a real Whisper model once, on the first transcription request."""
    global _whisper_model
    if _whisper_model is None:
        from faster_whisper import WhisperModel
        model_name = os.getenv("WHISPER_MODEL", "tiny")
        _whisper_model = WhisperModel(model_name, device="cpu", compute_type="int8")
    return _whisper_model


@app.get("/")
def health():
    return jsonify({"status": "ok", "service": "voice", "features": ["whisper-stt", "edge-tts"]})


@app.post("/api/transcribe")
def transcribe():
    audio = request.files.get("audio")
    if audio is None or not audio.filename:
        return jsonify({"success": False, "error": "Thiếu file audio."}), 400

    suffix = Path(audio.filename).suffix.lower() or ".webm"
    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp:
            temp_path = temp.name
            audio.save(temp_path)
        segments, _ = get_whisper_model().transcribe(
            temp_path, language="vi", vad_filter=True, beam_size=5
        )
        text = " ".join(segment.text.strip() for segment in segments).strip()
        if not text:
            return jsonify({"success": False, "error": "Không nhận diện được lời nói."}), 422
        return jsonify({"success": True, "text": text})
    except Exception as error:
        app.logger.exception("Whisper transcription failed")
        return jsonify({"success": False, "error": f"Whisper không xử lý được audio: {error}"}), 502
    finally:
        if temp_path:
            Path(temp_path).unlink(missing_ok=True)


async def synthesize_speech(text: str, output_path: str):
    import edge_tts
    communicator = edge_tts.Communicate(text, voice=os.getenv("EDGE_TTS_VOICE", "vi-VN-HoaiMyNeural"))
    await communicator.save(output_path)


@app.post("/api/tts")
def text_to_speech():
    payload = request.get_json(silent=True) or {}
    text = str(payload.get("text", "")).strip()
    if not text:
        return jsonify({"success": False, "error": "Thiếu nội dung TTS."}), 400
    if len(text) > 1000:
        return jsonify({"success": False, "error": "Nội dung TTS quá dài."}), 413

    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".mp3") as temp:
            temp_path = temp.name
        asyncio.run(synthesize_speech(text, temp_path))
        response = send_file(temp_path, mimetype="audio/mpeg", as_attachment=False, download_name="weather-answer.mp3")

        @after_this_request
        def remove_audio_file(response):
            Path(temp_path).unlink(missing_ok=True)
            return response

        return response
    except Exception as error:
        app.logger.exception("Edge TTS failed")
        if temp_path:
            Path(temp_path).unlink(missing_ok=True)
        return jsonify({"success": False, "error": f"Edge TTS không khả dụng: {error}"}), 502


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.getenv("PORT", "8100")), debug=False)
