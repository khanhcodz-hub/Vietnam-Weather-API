import time
import requests
from requests_cache import CachedSession

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"

params = {
    "latitude": 21.0285,
    "longitude": 105.8542,
    "current": "temperature_2m",
    "timezone": "Asia/Bangkok"
}

NUM_REQUESTS = 100

print("=" * 50)
print("Benchmark WITHOUT cache")
print("=" * 50)

start = time.perf_counter()

for _ in range(NUM_REQUESTS):
    requests.get(OPEN_METEO_URL, params=params)

end = time.perf_counter()

no_cache = end - start

print(f"100 requests: {no_cache:.2f} seconds")
print(f"Average: {(no_cache/NUM_REQUESTS)*1000:.2f} ms/request")

print()

print("=" * 50)
print("Benchmark WITH cache")
print("=" * 50)

session = CachedSession(
    "weather_cache",
    expire_after=1800
)

start = time.perf_counter()

for _ in range(NUM_REQUESTS):
    session.get(OPEN_METEO_URL, params=params)

end = time.perf_counter()

cache = end - start

print(f"100 requests: {cache:.2f} seconds")
print(f"Average: {(cache/NUM_REQUESTS)*1000:.2f} ms/request")

print()

improvement = (1 - cache/no_cache) * 100

print("=" * 50)
print(f"Speed Improvement: {improvement:.2f}%")
print("=" * 50)