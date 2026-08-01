"""
Việt Nam Weather API Client & Server Scaffold
Fetches live weather data from Open-Meteo API for 63 Vietnam provinces with caching.
"""

import sys
import http.server
import socketserver
import webbrowser
from typing import Dict, Any, Optional
import requests
from requests_cache import CachedSession

# Ensure UTF-8 output encoding for Windows terminal compatibility
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')


OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"

# Major Vietnam Province Coordinates Reference
VIETNAM_PROVINCES = {
    "ha-noi": {"name": "Hà Nội", "lat": 21.0285, "lon": 105.8542, "region": "Bắc Bộ"},
    "tp-hcm": {"name": "TP. Hồ Chí Minh", "lat": 10.8231, "lon": 106.6297, "region": "Nam Bộ"},
    "da-nang": {"name": "Đà Nẵng", "lat": 16.0544, "lon": 108.2022, "region": "Trung Bộ"},
    "hai-phong": {"name": "Hải Phòng", "lat": 20.8449, "lon": 106.6881, "region": "Bắc Bộ"},
    "can-tho": {"name": "Cần Thơ", "lat": 10.0452, "lon": 105.7469, "region": "Nam Bộ"},
    "da-lat": {"name": "Đà Lạt (Lâm Đồng)", "lat": 11.9404, "lon": 108.4583, "region": "Trung Bộ"},
    "nha-trang": {"name": "Nha Trang (Khánh Hòa)", "lat": 12.2471, "lon": 109.1967, "region": "Trung Bộ"},
    "hue": {"name": "Huế (Thừa Thiên Huế)", "lat": 16.4637, "lon": 107.5909, "region": "Trung Bộ"},
    "phu-quoc": {"name": "Phú Quốc (Kiên Giang)", "lat": 10.0125, "lon": 105.0809, "region": "Nam Bộ"},
}


def get_weather_by_coords(lat: float, lon: float, cache_expire: int = 1800) -> Dict[str, Any]:
    """
    Fetch current weather and daily forecast for specified coordinates using Open-Meteo API with caching.
    """
    params = {
        "latitude": lat,
        "longitude": lon,
        "current": "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,uv_index",
        "daily": "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max",
        "timezone": "Asia/Bangkok"
    }

    with CachedSession("weather_cache", expire_after=cache_expire) as session:
        response = session.get(OPEN_METEO_URL, params=params, timeout=10)
        response.raise_for_status()
        return response.json()


def get_province_weather(province_key: str = "ha-noi") -> Dict[str, Any]:
    """Fetch weather for a specific Vietnam province key."""
    if province_key not in VIETNAM_PROVINCES:
        raise ValueError(f"Tỉnh thành '{province_key}' không có trong danh sách mẫu. Danh sách hợp lệ: {list(VIETNAM_PROVINCES.keys())}")
    
    prov = VIETNAM_PROVINCES[province_key]
    data = get_weather_by_coords(prov["lat"], prov["lon"])
    data["province_info"] = prov
    return data


def start_local_server(port: int = 8000):
    """Starts a local HTTP server to view the Vietnam Weather Portal in browser."""
    handler = http.server.SimpleHTTPRequestHandler
    with socketserver.TCPServer(("", port), handler) as httpd:
        url = f"http://localhost:{port}"
        print(f"🌍 Ứng dụng Thời Tiết Việt Nam đang chạy tại: {url}")
        print("Bấm Ctrl+C để dừng máy chủ.")
        webbrowser.open(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nĐã dừng máy chủ thành công.")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "serve":
        port = int(sys.argv[2]) if len(sys.argv) > 2 else 8000
        start_local_server(port)
    else:
        print("=== KIỂM TRA THỜI TIẾT TỈNH THÀNH VIỆT NAM (Python API) ===")
        hn_data = get_province_weather("ha-noi")
        current = hn_data["current"]
        print(f"📍 Tỉnh/Thành: {hn_data['province_info']['name']} ({hn_data['province_info']['region']})")
        print(f"🌡️ Nhiệt độ hiện tại: {current['temperature_2m']}°C (Cảm giác: {current['apparent_temperature']}°C)")
        print(f"💧 Độ ẩm: {current['relative_humidity_2m']}%")
        print(f"💨 Tốc độ gió: {current['wind_speed_10m']} km/h")
        print(f"☀️ Chỉ số UV: {current['uv_index']}")
        print("\nĐể mở giao diện Web thời tiết đẹp mắt trên trình duyệt, hãy chạy: python weather_api.py serve")
