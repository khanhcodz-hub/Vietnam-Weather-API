# Việt Nam Weather Portal (Thời Tiết Việt Nam) 🌤️

Ứng dụng web hiện đại cho phép xem và tra cứu thời tiết thời gian thực cho **63 tỉnh thành phố tại Việt Nam** với dữ liệu trực tiếp từ Open-Meteo API (không cần API Key).

## 🌟 Tính Năng Nổi Bật

- 📍 **Đầy đủ 63 Tỉnh Thành**: Có sẵn tọa độ chuẩn của tất cả tỉnh thành từ Bắc vào Nam.
- ⚡ **Dữ liệu thời gian thực (Live Data)**: Nhiệt độ hiện tại, cảm giác nhiệt độ, độ ẩm, tốc độ & hướng gió, chỉ số UV, áp suất khí quyển, thời gian bình minh / hoàng hôn.
- 🔍 **Tìm kiếm thông minh**: Hỗ trợ tìm kiếm không dấu ("Ha Noi" -> "Hà Nội", "tphcm" -> "TP. Hồ Chí Minh").
- 🗺️ **Lọc theo vùng miền**: Phân loại theo Bắc Bộ, Trung Bộ, Nam Bộ.
- ⏰ **Dự báo 24 Giờ & 7 Ngày**: Biểu đồ nhiệt độ theo giờ và dự báo xu hướng thời tiết 7 ngày tới.
- ❤️ **Tỉnh thành yêu thích**: Đánh dấu và lưu lại danh sách các tỉnh thành quan tâm vào bộ nhớ trình duyệt (`localStorage`).
- 🎨 **Giao diện Glassmorphism**: Màu sắc và hình nền động tự thay đổi theo trạng thái thời tiết (Nắng, Mưa, Mây, Dông, Ban đêm).

## 🚀 Hướng Dẫn Khởi Chạy

### Cách 1: Khởi chạy bằng Python Server (Khuyên dùng)

```powershell
# Chạy máy chủ Web tích hợp
python weather_api.py serve
```

Trình duyệt sẽ tự động mở địa chỉ `http://localhost:8000`.

### Cách 2: Mở trực tiếp file HTML

Bấm đúp chuột vào file [index.html](file:///f:/weather.api/index.html) để mở trực tiếp trong trình duyệt web của bạn.

### Cách 3: Sử dụng Python API Client

```powershell
python weather_api.py
```
