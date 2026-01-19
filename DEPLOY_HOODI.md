# 🚀 HƯỚNG DẪN DEPLOY LÊN ETHEREUM HOODI TESTNET

## 📋 Thông tin Ethereum Hoodi Testnet

- **Network Name**: Ethereum Hoodi
- **Chain ID**: 560048 (0x88bb0)
- **Currency**: ETH
- **RPC URL**: https://0xrpc.io/hoodi
- **Block Explorer**: https://light-hoodi.beaconcha.in

## 🔧 Chuẩn bị

### Bước 1: Cấu hình MetaMask

1. Mở MetaMask
2. Click vào menu mạng (Network)
3. Chọn "Add Network" hoặc "Add Network Manually"
4. Nhập thông tin:
   - **Network Name**: Ethereum Hoodi
   - **RPC URL**: `https://0xrpc.io/hoodi`
   - **Chain ID**: `560048`
   - **Currency Symbol**: ETH
   - **Block Explorer**: `https://light-hoodi.beaconcha.in`
5. Click "Save"

### Bước 2: Lấy testnet ETH (Faucet)

⚠️ **Quan trọng**: Bạn cần có testnet ETH để trả gas fee khi deploy

1. Truy cập faucet Ethereum Hoodi (tìm kiếm "Ethereum Hoodi faucet")
2. Nhập địa chỉ ví MetaMask của bạn
3. Nhận testnet ETH miễn phí
4. Chờ vài phút để ETH về ví

### Bước 3: Xuất Private Key từ MetaMask

⚠️ **Cảnh báo bảo mật**: Private key rất quan trọng, KHÔNG chia sẻ với ai!

1. Mở MetaMask
2. Click vào icon 3 chấm (...)
3. Chọn "Account Details"
4. Click "Export Private Key"
5. Nhập mật khẩu MetaMask
6. Copy private key (bao gồm cả prefix "0x")

### Bước 4: Tạo file .env

1. Tạo file `.env` trong thư mục gốc dự án:
   ```bash
   copy .env.example .env
   ```

2. Mở file `.env` và thay thế private key:
   ```
   PRIVATE_KEY=0xYOUR_PRIVATE_KEY_HERE
   ```

⚠️ **Lưu ý**: 
- File `.env` đã được thêm vào `.gitignore` để tránh bị push lên Git
- KHÔNG BAO GIỜ commit file `.env` lên repository công khai

## 🚀 Deploy Smart Contract

### Bước 1: Kiểm tra cấu hình

Đảm bảo file `hardhat.config.js` đã có cấu hình Ethereum Hoodi:

```javascript
hoodi: {
  url: "https://0xrpc.io/hoodi",
  chainId: 560048,
  accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
  gasPrice: "auto"
}
```

### Bước 2: Chạy lệnh deploy

Mở terminal và chạy:

```bash
npm run deploy:hoodi
```

Hoặc:

```bash
npx hardhat run scripts/deploy.js --network hoodi
```

### Bước 3: Kiểm tra kết quả

Sau khi deploy thành công, bạn sẽ thấy:

```
Deploying StudentFeedback contract...
StudentFeedback deployed to: 0xYOUR_CONTRACT_ADDRESS
Deployment saved to deployments/StudentFeedback-hoodi.json
```

- Contract address sẽ được lưu trong file `deployments/StudentFeedback-hoodi.json`
- Bạn có thể xem contract trên block explorer: `https://light-hoodi.beaconcha.in/address/YOUR_CONTRACT_ADDRESS`

## 🔄 Cập nhật Frontend & Backend

### Cập nhật Frontend

1. Mở file `frontend/src/utils/contractConfig.json`
2. Cập nhật thông tin contract mới:
   ```json
   {
     "address": "0xYOUR_NEW_CONTRACT_ADDRESS",
     "chainId": 560048,
     "network": "hoodi"
   }
   ```

### Cập nhật Backend

1. Copy file contract ABI:
   ```bash
   copy deployments\StudentFeedback-hoodi.json backend\config\StudentFeedback.json
   ```

2. Mở file `backend/config/blockchain.config.js`
3. Cập nhật cấu hình:
   ```javascript
   module.exports = {
     network: {
       url: "https://0xrpc.io/hoodi",
       chainId: 560048
     },
     contractAddress: "0xYOUR_NEW_CONTRACT_ADDRESS"
   };
   ```

## ✅ Kiểm tra

1. **Xem trên Block Explorer**:
   - Truy cập: `https://light-hoodi.beaconcha.in/address/YOUR_CONTRACT_ADDRESS`
   - Kiểm tra contract đã được deploy thành công

2. **Chạy Frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

3. **Kết nối MetaMask**:
   - Đảm bảo đã chuyển sang mạng "Ethereum Hoodi"
   - Click "Connect Wallet" trong ứng dụng
   - Gửi thử một feedback

## 🐛 Xử lý sự cố

### Lỗi: "insufficient funds for gas"
- **Nguyên nhân**: Không đủ testnet ETH
- **Giải pháp**: Lấy thêm ETH từ faucet

### Lỗi: "invalid private key"
- **Nguyên nhân**: Private key không đúng format
- **Giải pháp**: Đảm bảo private key có prefix "0x" và đủ 64 ký tự hex

### Lỗi: "nonce too low"
- **Nguyên nhân**: Nonce bị conflict
- **Giải pháp**: Reset MetaMask: Settings > Advanced > Clear activity tab data

### Lỗi: "network not found"
- **Nguyên nhân**: Chưa cài đặt dotenv hoặc file .env không tồn tại
- **Giải pháp**: 
  ```bash
  npm install dotenv
  copy .env.example .env
  ```

## 📊 So sánh: Localhost vs Ethereum Hoodi

| Tính năng | Localhost (Hardhat) | Ethereum Hoodi Testnet |
|-----------|---------------------|------------------------|
| **Tốc độ** | Rất nhanh (tức thì) | Vài giây/giao dịch |
| **Chi phí** | Miễn phí | Testnet ETH (miễn phí) |
| **Độ bền dữ liệu** | Mất khi tắt node | Lưu vĩnh viễn |
| **Truy cập** | Chỉ local | Truy cập toàn cầu |
| **Block Explorer** | Không có | Có (beaconcha.in) |
| **Phù hợp cho** | Development, testing | Testing gần production |

## 🎯 Lợi ích khi deploy lên Testnet

✅ **Dữ liệu không bị mất** khi tắt máy
✅ **Có thể chia sẻ** với người khác qua địa chỉ contract
✅ **Kiểm tra trên Block Explorer** công khai
✅ **Trải nghiệm gần giống mainnet** (có gas fee, network latency)
✅ **Dữ liệu lưu vĩnh viễn** trên blockchain công khai

## 📝 Lưu ý quan trọng

1. **Testnet ≠ Mainnet**: Đây vẫn là mạng test, không phải mainnet thực
2. **Testnet ETH không có giá trị**: Đừng mua/bán testnet ETH
3. **Bảo mật Private Key**: Dù là testnet, vẫn nên giữ private key bảo mật
4. **Backup địa chỉ contract**: Lưu lại contract address sau khi deploy

## 🎉 Hoàn thành!

Sau khi hoàn thành các bước trên, hệ thống của bạn đã:
- ✅ Deploy lên Ethereum Hoodi Testnet
- ✅ Dữ liệu lưu vĩnh viễn trên blockchain
- ✅ Có thể truy cập từ bất kỳ đâu
- ✅ Xem được trên Block Explorer công khai

Giờ bạn có thể test hệ thống một cách chuyên nghiệp hơn! 🚀
