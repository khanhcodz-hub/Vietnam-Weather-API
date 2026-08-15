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
TIMEOUT = 10


def benchmark_without_cache():
    print("=" * 50)
    print("Benchmark WITHOUT cache")
    print("=" * 50)

    success = 0
    failed = 0
    first_error = None

    start = time.perf_counter()

    for i in range(NUM_REQUESTS):
        try:
            response = requests.get(
                OPEN_METEO_URL,
                params=params,
                timeout=TIMEOUT
            )
            response.raise_for_status()
            success += 1

        except requests.RequestException as error:
            failed += 1
            first_error = first_error or str(error)

    end = time.perf_counter()

    elapsed = end - start

    print(f"100 requests: {elapsed:.2f} seconds")
    print(f"Average: {(elapsed / NUM_REQUESTS) * 1000:.2f} ms/request")
    print(f"Success: {success}")
    print(f"Failed: {failed}")
    if first_error:
        print(f"First error: {first_error}")

    return elapsed, success, failed


def benchmark_with_cache():
    print()
    print("=" * 50)
    print("Benchmark WITH cache")
    print("=" * 50)

    session = CachedSession(
        "weather_cache",
        backend="sqlite",
        expire_after=1800
    )

    success = 0
    failed = 0
    first_error = None

    # Populate the same SQLite cache used by the API before measuring cache hits.
    try:
        warmup = session.get(OPEN_METEO_URL, params=params, timeout=TIMEOUT)
        warmup.raise_for_status()
    except requests.RequestException as error:
        print(f"Cache warm-up failed: {error}")

    start = time.perf_counter()

    for i in range(NUM_REQUESTS):
        try:
            response = session.get(
                OPEN_METEO_URL,
                params=params,
                timeout=TIMEOUT
            )
            response.raise_for_status()
            success += 1

        except requests.RequestException as error:
            failed += 1
            first_error = first_error or str(error)

    end = time.perf_counter()

    elapsed = end - start

    print(f"100 requests: {elapsed:.2f} seconds")
    print(f"Average: {(elapsed / NUM_REQUESTS) * 1000:.2f} ms/request")
    print(f"Success: {success}")
    print(f"Failed: {failed}")
    if first_error:
        print(f"First error: {first_error}")

    session.close()

    return elapsed, success, failed


# ============================================================
# RUN BENCHMARK
# ============================================================

no_cache, no_cache_success, _ = benchmark_without_cache()

cache, cache_success, _ = benchmark_with_cache()

if no_cache > 0 and no_cache_success and cache_success:
    improvement = (1 - cache / no_cache) * 100
else:
    improvement = 0

print()
print("=" * 50)
print(f"Speed Improvement: {improvement:.2f}%")
print("=" * 50)
