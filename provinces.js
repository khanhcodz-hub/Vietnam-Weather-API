/**
 * Database of 63 Vietnam Provinces & Cities with geographical coordinates and regional categorization.
 */
window.VIETNAM_PROVINCES = [
    // Major Metropolises & Northern Region (Bắc Bộ)
    { id: "ha-noi", name: "Hà Nội", region: "bac-bo", lat: 21.0285, lon: 105.8542, capitalized: "HÀ NỘI", featured: true },
    { id: "hai-phong", name: "Hải Phòng", region: "bac-bo", lat: 20.8449, lon: 106.6881, capitalized: "HẢI PHÒNG", featured: true },
    { id: "quang-ninh", name: "Quảng Ninh (Hạ Long)", region: "bac-bo", lat: 20.9505, lon: 107.0734, capitalized: "QUẢNG NINH", featured: true },
    { id: "lao-cai", name: "Lào Cai (Sa Pa)", region: "bac-bo", lat: 22.4856, lon: 103.9707, capitalized: "LÀO CAI", featured: true },
    { id: "ha-giang", name: "Hà Giang", region: "bac-bo", lat: 22.8232, lon: 104.9838, capitalized: "HÀ GIANG" },
    { id: "cao-bang", name: "Cao Bằng", region: "bac-bo", lat: 22.6658, lon: 105.9739, capitalized: "CAO BẰNG" },
    { id: "bac-kan", name: "Bắc Kạn", region: "bac-bo", lat: 22.1470, lon: 105.8348, capitalized: "BẮC KẠN" },
    { id: "tuyen-quang", name: "Tuyên Quang", region: "bac-bo", lat: 21.8237, lon: 105.2150, capitalized: "TUYÊN QUANG" },
    { id: "yen-bai", name: "Yên Bái", region: "bac-bo", lat: 21.7051, lon: 104.8732, capitalized: "YÊN BÁI" },
    { id: "thai-nguyen", name: "Thái Nguyên", region: "bac-bo", lat: 21.5928, lon: 105.8442, capitalized: "THÁI NGUYÊN" },
    { id: "lang-son", name: "Lạng Sơn", region: "bac-bo", lat: 21.8537, lon: 106.7610, capitalized: "LẠNG SƠN" },
    { id: "bac-giang", name: "Bắc Giang", region: "bac-bo", lat: 21.2731, lon: 106.1946, capitalized: "BẮC GIANG" },
    { id: "phu-tho", name: "Phú Thọ", region: "bac-bo", lat: 21.3228, lon: 105.2281, capitalized: "PHÚ THỌ" },
    { id: "vinh-phuc", name: "Vĩnh Phúc", region: "bac-bo", lat: 21.3089, lon: 105.6049, capitalized: "VĨNH PHÚC" },
    { id: "bac-ninh", name: "Bắc Ninh", region: "bac-bo", lat: 21.1861, lon: 106.0763, capitalized: "BẮC NINH" },
    { id: "hai-duong", name: "Hải Dương", region: "bac-bo", lat: 20.9373, lon: 106.3146, capitalized: "HẢI DƯƠNG" },
    { id: "hung-yen", name: "Hưng Yên", region: "bac-bo", lat: 20.6464, lon: 106.0511, capitalized: "HƯNG YÊN" },
    { id: "thai-binh", name: "Thái Bình", region: "bac-bo", lat: 20.4464, lon: 106.3364, capitalized: "THÁI BÌNH" },
    { id: "ha-nam", name: "Hà Nam", region: "bac-bo", lat: 20.5839, lon: 105.9244, capitalized: "HÀ NAM" },
    { id: "nam-dinh", name: "Nam Định", region: "bac-bo", lat: 20.4371, lon: 106.1738, capitalized: "NAM ĐỊNH" },
    { id: "ninh-binh", name: "Ninh Bình", region: "bac-bo", lat: 20.2506, lon: 105.9744, capitalized: "NINH BÌNH", featured: true },
    { id: "dien-bien", name: "Điện Biên", region: "bac-bo", lat: 21.3860, lon: 103.0230, capitalized: "ĐIỆN BIÊN" },
    { id: "lai-chau", name: "Lai Châu", region: "bac-bo", lat: 22.3965, lon: 103.4589, capitalized: "LAI CHÂU" },
    { id: "son-la", name: "Sơn La", region: "bac-bo", lat: 21.3283, lon: 103.9144, capitalized: "SƠN LA" },
    { id: "hoa-binh", name: "Hòa Bình", region: "bac-bo", lat: 20.8172, lon: 105.3376, capitalized: "HÒA BÌNH" },

    // Central Region (Trung Bộ)
    { id: "da-nang", name: "Đà Nẵng", region: "trung-bo", lat: 16.0544, lon: 108.2022, capitalized: "ĐÀ NẴNG", featured: true },
    { id: "thua-thien-hue", name: "Thừa Thiên Huế", region: "trung-bo", lat: 16.4637, lon: 107.5909, capitalized: "THỪA THIÊN HUẾ", featured: true },
    { id: "khanh-hoa", name: "Khánh Hòa (Nha Trang)", region: "trung-bo", lat: 12.2471, lon: 109.1967, capitalized: "KHÁNH HÒA", featured: true },
    { id: "lam-dong", name: "Lâm Đồng (Đà Lạt)", region: "trung-bo", lat: 11.9404, lon: 108.4583, capitalized: "LÂM ĐỒNG", featured: true },
    { id: "thanh-hoa", name: "Thanh Hóa", region: "trung-bo", lat: 19.8067, lon: 105.7851, capitalized: "THANH HÓA" },
    { id: "nghe-an", name: "Nghệ An (Vinh)", region: "trung-bo", lat: 18.6734, lon: 105.6813, capitalized: "NGHỆ AN" },
    { id: "ha-tinh", name: "Hà Tĩnh", region: "trung-bo", lat: 18.3429, lon: 105.9056, capitalized: "HÀ TĨNH" },
    { id: "quang-binh", name: "Quảng Bình", region: "trung-bo", lat: 17.4760, lon: 106.5996, capitalized: "QUẢNG BÌNH" },
    { id: "quang-tri", name: "Quảng Trị", region: "trung-bo", lat: 16.7431, lon: 107.1855, capitalized: "QUẢNG TRỊ" },
    { id: "quang-nam", name: "Quảng Nam (Hội An)", region: "trung-bo", lat: 15.5736, lon: 108.4740, capitalized: "QUẢNG NAM" },
    { id: "quang-ngai", name: "Quảng Ngãi", region: "trung-bo", lat: 15.1205, lon: 108.7924, capitalized: "QUẢNG NGÃI" },
    { id: "binh-dinh", name: "Bình Định (Quy Nhơn)", region: "trung-bo", lat: 13.7820, lon: 109.2197, capitalized: "BÌNH ĐỊNH" },
    { id: "phu-yen", name: "Phú Yên", region: "trung-bo", lat: 13.0882, lon: 109.3113, capitalized: "PHÚ YÊN" },
    { id: "ninh-thuan", name: "Ninh Thuận", region: "trung-bo", lat: 11.5658, lon: 108.9884, capitalized: "NINH THUẬN" },
    { id: "binh-thuan", name: "Bình Thuận (Phan Thiết)", region: "trung-bo", lat: 11.0904, lon: 108.0722, capitalized: "BÌNH THUẬN" },
    { id: "kon-tum", name: "Kon Tum", region: "trung-bo", lat: 14.3542, lon: 108.0076, capitalized: "KON TUM" },
    { id: "gia-lai", name: "Gia Lai (Pleiku)", region: "trung-bo", lat: 13.9833, lon: 108.0000, capitalized: "GIA LAI" },
    { id: "dak-lak", name: "Đắk Lắk (Buôn Ma Thuột)", region: "trung-bo", lat: 12.6663, lon: 108.0383, capitalized: "ĐẮK LẮK" },
    { id: "dak-nong", name: "Đắk Nông", region: "trung-bo", lat: 12.0042, lon: 107.6848, capitalized: "ĐẮK NÔNG" },

    // Southern Region (Nam Bộ)
    { id: "tp-hcm", name: "TP. Hồ Chí Minh", region: "nam-bo", lat: 10.8231, lon: 106.6297, capitalized: "TP. HỒ CHÍ MINH", featured: true },
    { id: "can-tho", name: "Cần Thơ", region: "nam-bo", lat: 10.0452, lon: 105.7469, capitalized: "CẦN THƠ", featured: true },
    { id: "ba-ria-vung-tau", name: "Bà Rịa - Vũng Tàu", region: "nam-bo", lat: 10.5424, lon: 107.2428, capitalized: "BÀ RỊA - VŨNG TÀU", featured: true },
    { id: "kien-giang", name: "Kiên Giang (Phú Quốc)", region: "nam-bo", lat: 10.0125, lon: 105.0809, capitalized: "KIÊN GIANG", featured: true },
    { id: "binh-duong", name: "Bình Dương", region: "nam-bo", lat: 11.1719, lon: 106.6519, capitalized: "BÌNH DƯƠNG" },
    { id: "dong-nai", name: "Đồng Nai", region: "nam-bo", lat: 10.9574, lon: 106.8427, capitalized: "ĐỒNG NAI" },
    { id: "binh-phuoc", name: "Bình Phước", region: "nam-bo", lat: 11.7511, lon: 106.9184, capitalized: "BÌNH PHƯỚC" },
    { id: "tay-ninh", name: "Tây Ninh", region: "nam-bo", lat: 11.3667, lon: 106.1000, capitalized: "TÂY NINH" },
    { id: "long-an", name: "Long An", region: "nam-bo", lat: 10.5367, lon: 106.4111, capitalized: "LONG AN" },
    { id: "tien-giang", name: "Tiền Giang", region: "nam-bo", lat: 10.4287, lon: 106.3421, capitalized: "TIỀN GIANG" },
    { id: "ben-tre", name: "Bến Tre", region: "nam-bo", lat: 10.2415, lon: 106.3758, capitalized: "BẾN TRE" },
    { id: "tra-vinh", name: "Trà Vinh", region: "nam-bo", lat: 9.9348, lon: 106.3458, capitalized: "TRÀ VINH" },
    { id: "vinh-long", name: "Vĩnh Long", region: "nam-bo", lat: 10.2537, lon: 105.9722, capitalized: "VĨNH LONG" },
    { id: "dong-thap", name: "Đồng Tháp", region: "nam-bo", lat: 10.4938, lon: 105.6881, capitalized: "ĐỒNG THÁP" },
    { id: "an-giang", name: "An Giang", region: "nam-bo", lat: 10.5364, lon: 105.1059, capitalized: "AN GIANG" },
    { id: "hau-giang", name: "Hậu Giang", region: "nam-bo", lat: 9.7841, lon: 105.4701, capitalized: "HẬU GIANG" },
    { id: "soc-trang", name: "Sóc Trăng", region: "nam-bo", lat: 9.6035, lon: 105.9800, capitalized: "SÓC TRĂNG" },
    { id: "bac-lieu", name: "Bạc Liêu", region: "nam-bo", lat: 9.2941, lon: 105.7244, capitalized: "BẠC LIÊU" },
    { id: "ca-mau", name: "Cà Mau", region: "nam-bo", lat: 9.1769, lon: 105.1524, capitalized: "CÀ MAU" }
];

// Fallback alias for global variable
var VIETNAM_PROVINCES = window.VIETNAM_PROVINCES;

/**
 * Utility to remove Vietnamese diacritics for flexible search
 */
function removeVietnameseTones(str) {
    if (!str) return '';
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
    str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
    str = str.replace(/đ/g, "d");
    str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, "A");
    str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, "E");
    str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, "I");
    str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, "O");
    str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, "U");
    str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, "Y");
    str = str.replace(/Đ/g, "D");
    str = str.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, "");
    str = str.replace(/\u02C6|\u0306|\u031B/g, "");
    return str.toLowerCase().trim();
}
