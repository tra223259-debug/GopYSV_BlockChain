# 🎓 Hệ thống Góp Ý Sinh Viên trên Blockchain

Smart Contract quản lý hệ thống góp ý của sinh viên sử dụng Solidity và Hardhat.

## 📋 Yêu cầu hệ thống

- Node.js (phiên bản 18 trở lên)
- npm hoặc yarn

## 🚀 Hướng dẫn cài đặt

### Bước 1: Cài đặt các gói phụ thuộc

```bash
npm install
```

Lệnh này sẽ cài đặt:
- `hardhat`: Framework phát triển Ethereum
- `@nomicfoundation/hardhat-toolbox`: Bộ công cụ Hardhat (bao gồm ethers.js, testing tools, v.v.)
- `@openzeppelin/contracts`: Thư viện Smart Contract chuẩn (nếu cần)

### Bước 2: Compile Smart Contract

```bash
npm run compile
```

hoặc

```bash
npx hardhat compile
```

## 📦 Cách Deploy Contract

### Deploy lên Hardhat Network (mạng test nội bộ)

```bash
npm run deploy
```

hoặc

```bash
npx hardhat run scripts/deploy.js
```

### Deploy lên Hardhat Node (localhost)

**Terminal 1**: Khởi động node
```bash
npm run node
```

**Terminal 2**: Deploy contract
```bash
npm run deploy:localhost
```

## 📁 Cấu trúc thư mục

```
GopYSV_BlockChain/
├── contracts/              # Smart Contracts (.sol)
│   └── StudentFeedback.sol
├── scripts/               # Scripts deploy và tương tác
│   └── deploy.js
├── deployments/           # Thông tin contract đã deploy
├── test/                  # Test cases
├── hardhat.config.js      # Cấu hình Hardhat
├── package.json           # Dependencies
└── README.md
```

## 📝 Thông tin Contract

### StudentFeedback.sol

Smart Contract quản lý góp ý của sinh viên với các chức năng:

- ✅ Sinh viên tạo góp ý mới
- ✅ Admin cập nhật trạng thái góp ý
- ✅ Xem danh sách tất cả góp ý
- ✅ Lọc góp ý theo trạng thái
- ✅ Quản lý quyền Admin

### Các trạng thái góp ý:
- `DangXemXet` (0): Góp ý đang chờ xem xét
- `DaXuLy` (1): Góp ý đã được xử lý
- `TuChoi` (2): Góp ý bị từ chối

## 🧪 Chạy Test

```bash
npm test
```

## 📖 Sử dụng

Sau khi deploy, địa chỉ contract sẽ được lưu trong thư mục `deployments/`.

Bạn có thể sử dụng địa chỉ này để tương tác với contract thông qua:
- Web3.js
- Ethers.js
- Hardhat Console
- Ứng dụng Frontend

## 🔧 Cấu hình

Chỉnh sửa file `hardhat.config.js` để thay đổi:
- Phiên bản Solidity
- Cấu hình mạng
- Đường dẫn thư mục

## 📄 License

MIT
