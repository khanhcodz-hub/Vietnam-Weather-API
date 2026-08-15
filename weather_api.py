"""
Vietnam Weather API
Flask REST API + Open-Meteo + SQLite cache
"""

import re
from pathlib import Path
from typing import Dict, Any

from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
from requests_cache import CachedSession


# ============================================================
# CONFIG
# ============================================================

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"

CACHE_EXPIRE = 1800  # 30 minutes
CACHE_FILE = Path(__file__).with_name("weather_cache.sqlite")

app = Flask(__name__)
CORS(app)


# ============================================================
# VIETNAM PROVINCES
# ============================================================

VIETNAM_PROVINCES = {
    "ha-noi": {
        "name": "Hà Nội",
        "lat": 21.0285,
        "lon": 105.8542,
        "region": "Bắc Bộ"
    },
    "tp-hcm": {
        "name": "TP. Hồ Chí Minh",
        "lat": 10.8231,
        "lon": 106.6297,
        "region": "Nam Bộ"
    },
    "da-nang": {
        "name": "Đà Nẵng",
        "lat": 16.0544,
        "lon": 108.2022,
        "region": "Trung Bộ"
    },
    "hai-phong": {
        "name": "Hải Phòng",
        "lat": 20.8449,
        "lon": 106.6881,
        "region": "Bắc Bộ"
    },
    "can-tho": {
        "name": "Cần Thơ",
        "lat": 10.0452,
        "lon": 105.7469,
        "region": "Nam Bộ"
    },
    "da-lat": {
        "name": "Đà Lạt (Lâm Đồng)",
        "lat": 11.9404,
        "lon": 108.4583,
        "region": "Trung Bộ"
    },
    "nha-trang": {
        "name": "Nha Trang (Khánh Hòa)",
        "lat": 12.2471,
        "lon": 109.1967,
        "region": "Trung Bộ"
    },
    "hue": {
        "name": "Huế (Thừa Thiên Huế)",
        "lat": 16.4637,
        "lon": 107.5909,
        "region": "Trung Bộ"
    },
    "phu-quoc": {
        "name": "Phú Quốc (Kiên Giang)",
        "lat": 10.0125,
        "lon": 105.0809,
        "region": "Nam Bộ"
    },
}


def load_frontend_provinces() -> Dict[str, Dict[str, Any]]:
    """Load the coordinates used by the existing 63-province frontend.

    Keeping this data in one place prevents a province selected in the UI from
    being rejected by the API because of a duplicated, out-of-date list.
    """
    source = Path(__file__).with_name("provinces.js").read_text(encoding="utf-8")
    pattern = re.compile(
        r'\{\s*id:\s*"(?P<id>[^"]+)"\s*,\s*name:\s*"(?P<name>[^"]+)"'
        r'\s*,\s*region:\s*"(?P<region>[^"]+)"\s*,\s*lat:\s*'
        r'(?P<lat>-?\d+(?:\.\d+)?)\s*,\s*lon:\s*(?P<lon>-?\d+(?:\.\d+)?)'
    )
    return {
        match["id"]: {
            "name": match["name"],
            "lat": float(match["lat"]),
            "lon": float(match["lon"]),
            "region": match["region"],
        }
        for match in pattern.finditer(source)
    }


# The frontend is the canonical complete list (63 provinces); retain the
# built-in mapping above for backwards-compatible province aliases.
VIETNAM_PROVINCES.update(load_frontend_provinces())

# One application-wide session is essential: all API requests use this same
# SQLite cache at weather_cache.sqlite.
weather_session = CachedSession(
    str(CACHE_FILE.with_suffix("")), backend="sqlite", expire_after=CACHE_EXPIRE
)


# ============================================================
# WEATHER API + CACHE
# ============================================================

def get_weather_by_coords(
    lat: float,
    lon: float,
    cache_expire: int = CACHE_EXPIRE
) -> Dict[str, Any]:

    params = {
        "latitude": lat,
        "longitude": lon,
        "current": (
            "temperature_2m,"
            "relative_humidity_2m,"
            "apparent_temperature,"
            "is_day,"
            "weather_code,"
            "surface_pressure,"
            "wind_speed_10m,"
            "wind_direction_10m,"
            "uv_index"
        ),
        "hourly": (
            "temperature_2m,"
            "precipitation_probability,"
            "weather_code"
        ),
        "daily": (
            "weather_code,"
            "temperature_2m_max,"
            "temperature_2m_min,"
            "sunrise,"
            "sunset,"
            "uv_index_max"
        ),
        "timezone": "Asia/Bangkok"
    }

    response = weather_session.get(
        OPEN_METEO_URL,
        params=params,
        timeout=10,
        expire_after=cache_expire,
    )
    response.raise_for_status()
    return response.json()


def get_province_weather(
    province_key: str = "ha-noi"
) -> Dict[str, Any]:

    if province_key not in VIETNAM_PROVINCES:
        raise ValueError(
            f"Tỉnh thành '{province_key}' không có trong danh sách."
        )

    province = VIETNAM_PROVINCES[province_key]

    data = get_weather_by_coords(
        province["lat"],
        province["lon"]
    )

    data["province_info"] = province

    return data


# ============================================================
# API ROUTES
# ============================================================

@app.route("/")
def home():
    return jsonify({
        "status": "ok",
        "message": "Vietnam Weather API is running",
        "endpoints": {
            "weather": "/api/weather?province=ha-noi"
        }
    })


@app.route("/api/weather")
def weather_api():

    province = request.args.get(
        "province",
        "ha-noi"
    )

    try:

        data = get_province_weather(province)

        return jsonify({
            "success": True,
            "province": province,
            "data": data
        })

    except ValueError as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 400

    except requests.RequestException as error:

        return jsonify({
            "success": False,
            "error": "Không thể kết nối Open-Meteo",
            "details": str(error)
        }), 502

    except Exception as error:

        return jsonify({
            "success": False,
            "error": "Lỗi server",
            "details": str(error)
        }), 500


# ============================================================
# RUN SERVER
# ============================================================

if __name__ == "__main__":

    print("=" * 60)
    print("Vietnam Weather API")
    print("=" * 60)

    print("Backend đang chạy tại:")
    print("http://127.0.0.1:8000")

    print()
    print("API test:")
    print("http://127.0.0.1:8000/api/weather?province=ha-noi")

    app.run(
        host="0.0.0.0",
        port=8000,
        debug=False
    )
