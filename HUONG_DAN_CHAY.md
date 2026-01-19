# 🚀 HƯỚNG DẪN CHẠY DỰ ÁN HỆ THỐNG GÓP Ý SINH VIÊN TRÊN BLOCKCHAIN

## 📋 Yêu cầu hệ thống

- **Node.js**: Phiên bản 18 trở lên (kiểm tra bằng `node --version`)
- **npm**: Đi kèm với Node.js (hoặc yarn)
- **MetaMask**: Extension trên trình duyệt Chrome/Firefox để tương tác với blockchain
- **Git**: Để clone repository (nếu cần)

## 📦 Cài đặt Dependencies

### Bước 1: Cài đặt dependencies cho toàn bộ dự án

Mở terminal trong thư mục gốc của dự án (`d:\GopYSV_BlockChain`) và chạy:

```bash
# Cài đặt dependencies cho Hardhat (smart contract)
npm install

# Cài đặt dependencies cho Backend
cd backend
npm install
cd ..cd

# Cài đặt dependencies cho Frontend
cd frontend
npm install
cd ..
```

## 🏃‍♂️ Chạy Dự Án

### Bước 1: Khởi động Hardhat Network (Blockchain Local)

Mở **Terminal 1** và chạy:

```bash
npm run node
```

- Lệnh này sẽ khởi động một blockchain test nội bộ tại `http://127.0.0.1:8545`
- Hardhat cung cấp 20 tài khoản test với 1000 ETH mỗi tài khoản
- **Lưu ý**: Giữ terminal này mở để blockchain chạy liên tục

### Bước 2: Deploy Smart Contract

Mở **Terminal 2** và chạy:

```bash
npm run deploy:localhost
```

- Contract sẽ được deploy lên mạng Hardhat local
- Địa chỉ contract sẽ được lưu trong file `deployments/StudentFeedback-hardhat.json`
- **Lưu ý**: Đảm bảo Terminal 1 (Hardhat node) đang chạy

### Bước 3: Khởi động Backend API

Mở **Terminal 3** và chạy:

```bash
cd backend
npm run dev
```

- Backend sẽ chạy tại `http://localhost:3000`
- API này cung cấp endpoints để đọc dữ liệu feedback
- **Lưu ý**: Có thể bỏ qua bước này nếu chỉ dùng frontend trực tiếp

### Bước 4: Khởi động Frontend

Mở **Terminal 4** và chạy:

```bash
cd frontend
npm run dev
```

- Frontend sẽ chạy tại `http://localhost:5173`
- Mở trình duyệt và truy cập URL này

## 🦊 Cấu hình MetaMask

### Bước 1: Thêm mạng Hardhat Local

1. Mở MetaMask extension
2. Click vào icon mạng (mặc định là Ethereum Mainnet)
3. Chọn "Add Network"
4. Nhập thông tin:
   - **Network Name**: Hardhat Local
   - **New RPC URL**: `http://127.0.0.1:8545`
   - **Chain ID**: `31337`
   - **Currency Symbol**: ETH
   - **Block Explorer URL**: (để trống)

### Bước 2: Import tài khoản test

1. Trong MetaMask, click vào icon tài khoản (hình tròn)
2. Chọn "Import Account"
3. Chọn "Private Key"
4. Copy private key từ Terminal 1 (Hardhat node) - thường là tài khoản đầu tiên:
   ```
   Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```
5. Đặt tên tài khoản (ví dụ: "Hardhat Account 1")

## 🎯 Cách sử dụng

1. **Truy cập ứng dụng**: Mở `http://localhost:5173` trong trình duyệt
2. **Kết nối ví**: Click "Connect Wallet" và chọn MetaMask
3. **Gửi góp ý**:
   - Điền form (mã sinh viên, loại góp ý, nội dung)
   - Click "Gửi góp ý"
   - Xác nhận giao dịch trên MetaMask popup
4. **Xem feedback**: Admin có thể xem và cập nhật trạng thái qua dashboard

## 🔧 Scripts hữu ích

### Hardhat Commands
```bash
npm run compile    # Compile smart contracts
npm run test       # Chạy tests
npm run node       # Khởi động Hardhat network
npm run deploy     # Deploy lên mạng mặc định
npm run deploy:localhost  # Deploy lên localhost
```

### Backend Commands
```bash
cd backend
npm run start      # Chạy production mode
npm run dev        # Chạy development mode (có auto-reload)
```

### Frontend Commands
```bash
cd frontend
npm run dev        # Chạy development server
npm run build      # Build cho production
npm run preview    # Preview build
npm run lint       # Kiểm tra linting
```

## 🐛 Xử lý sự cố

### Lỗi thường gặp:

1. **"Connection refused" khi deploy**:
   - Đảm bảo Hardhat node đang chạy (Terminal 1)
   - Kiểm tra port 8545 không bị chiếm

2. **MetaMask không kết nối được**:
   - Kiểm tra mạng Hardhat Local đã được thêm đúng
   - Đảm bảo RPC URL là `http://127.0.0.1:8545`

3. **Frontend không load được**:
   - Kiểm tra port 5173 không bị conflict
   - Đảm bảo đã cài đặt dependencies trong `frontend/`

4. **Transaction failed**:
   - Kiểm tra tài khoản có đủ ETH (Hardhat cung cấp 1000 ETH)
   - Kiểm tra gas limit trong MetaMask

### Debug tips:
- Mở Developer Tools (F12) trong trình duyệt để xem console errors
- Kiểm tra logs trong các terminal để tìm lỗi
- Đảm bảo tất cả dependencies đã được cài đặt đúng

## 📁 Cấu trúc dự án sau khi chạy

```
GopYSV_BlockChain/
├── contracts/              # Smart contracts (.sol)
├── scripts/               # Deployment scripts
├── deployments/           # Deployed contract addresses
├── backend/               # Node.js API server (port 3000)
├── frontend/              # React app (port 5173)
├── artifacts/             # Compiled contracts
└── cache/                 # Hardhat cache
```

## 🎉 Thành công!

Sau khi hoàn thành các bước trên, bạn sẽ có:
- ✅ Blockchain network chạy local
- ✅ Smart contract đã deploy
- ✅ Backend API (tùy chọn)
- ✅ Frontend ứng dụng web
- ✅ MetaMask kết nối sẵn

Bây giờ bạn có thể bắt đầu test hệ thống góp ý sinh viên!

## 📞 Hỗ trợ

Nếu gặp vấn đề, hãy kiểm tra:
- File `LUONG_HOAT_DONG.md` để hiểu luồng dữ liệu
- File `README.md` cho thông tin tổng quan
- Console errors trong trình duyệt và terminal</content>
<parameter name="filePath">d:\GopYSV_BlockChain\HUONG_DAN_CHAY.md