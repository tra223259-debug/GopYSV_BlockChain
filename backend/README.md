# 🔧 Backend API - Hệ thống Góp Ý Sinh Viên

Backend Node.js kết nối với Smart Contract trên Blockchain.

## 📦 Cài đặt

### Bước 1: Cài đặt dependencies

```bash
cd backend
npm install
```

### Bước 2: Cấu hình môi trường

Copy file `.env.example` thành `.env` và cập nhật thông tin:

```bash
cp .env.example .env
```

**Lưu ý:** File `.env` đã được tạo sẵn với thông tin từ contract đã deploy.

## 🚀 Chạy Backend Server

### Chạy ở chế độ development:

```bash
npm start
```

hoặc với nodemon (auto-reload):

```bash
npm run dev
```

Server sẽ chạy tại: **http://localhost:3001**

## 📡 API Endpoints

### 1. Kiểm tra server
```
GET /api/health
```

### 2. Kiểm tra kết nối Blockchain
```
GET /api/blockchain/check
```

### 3. Lấy tất cả feedback
```
GET /api/feedbacks
```

### 4. Lấy feedback theo ID
```
GET /api/feedbacks/:id
```

### 5. Tạo feedback mới
```
POST /api/feedbacks
Content-Type: application/json

{
  "maSinhVien": "SV001",
  "loaiGopY": "Học tập",
  "noiDung": "Nội dung góp ý",
  "linkHinhAnh": "https://example.com/image.jpg"
}
```

### 6. Cập nhật trạng thái feedback (Admin only)
```
PUT /api/feedbacks/:id/status
Content-Type: application/json

{
  "trangThai": 1
}
```

**Trạng thái:**
- `0` - DangXemXet
- `1` - DaXuLy
- `2` - TuChoi

## 🔧 Cấu trúc thư mục

```
backend/
├── config/
│   ├── blockchain.config.js    # Cấu hình kết nối blockchain
│   └── StudentFeedback.json    # ABI của Smart Contract
├── utils/
│   └── blockchain.js           # Các hàm kết nối và tương tác với contract
├── server.js                   # Main server file
├── .env                        # Biến môi trường (không commit)
├── .env.example               # Template biến môi trường
└── package.json               # Dependencies

```

## 🧪 Test API

### Sử dụng curl:

```bash
# Kiểm tra server
curl http://localhost:3001/api/health

# Kiểm tra kết nối blockchain
curl http://localhost:3001/api/blockchain/check

# Lấy tất cả feedback
curl http://localhost:3001/api/feedbacks

# Tạo feedback mới
curl -X POST http://localhost:3001/api/feedbacks \
  -H "Content-Type: application/json" \
  -d '{
    "maSinhVien": "SV001",
    "loaiGopY": "Học tập",
    "noiDung": "Test feedback",
    "linkHinhAnh": ""
  }'
```

## ⚠️ Lưu ý quan trọng

1. **Hardhat Node phải chạy trước:** Backend cần kết nối đến Hardhat Node. Mở terminal khác và chạy:
   ```bash
   npm run node
   ```

2. **Contract Address:** Địa chỉ contract trong `.env` phải khớp với contract đã deploy

3. **Private Keys:** Không chia sẻ private keys trong môi trường production. Keys hiện tại chỉ dùng cho development.

## 🔒 Bảo mật

- File `.env` chứa private keys nên **KHÔNG** được commit lên Git
- Trong production, nên sử dụng các dịch vụ quản lý key an toàn hơn
- CORS đã được enable cho phép Frontend gọi API

## 📝 Ghi chú

- Backend sử dụng **ethers.js v6** để tương tác với Blockchain
- Tất cả transaction sẽ được log ra console để dễ debug
- API trả về format JSON chuẩn với trường `success`, `message`, `data`
