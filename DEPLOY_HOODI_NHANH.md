# 🚀 Nhanh! Deploy lên Ethereum Hoodi trong 3 bước

## Bước 1: Lấy Private Key từ MetaMask

1. Mở MetaMask extension
2. Click vào icon **3 chấm** (...) → **Account Details**
3. Click **Export Private Key**
4. Nhập mật khẩu MetaMask
5. **Copy** private key (bao gồm 0x)

## Bước 2: Thêm Private Key vào file .env

1. Mở file `.env` trong thư mục gốc dự án
2. Dán private key vào sau `PRIVATE_KEY=`
   ```
   PRIVATE_KEY=0xYOUR_PRIVATE_KEY_HERE
   ```
3. **Lưu file**

## Bước 3: Deploy!

Chạy lệnh:

```bash
npm run deploy:hoodi
```

## ⚠️ Lưu ý quan trọng

### Cần có testnet ETH trước khi deploy!

Nếu bạn chưa có testnet ETH trên Ethereum Hoodi:

1. **Thêm mạng Hoodi vào MetaMask**:
   - Network Name: `Ethereum Hoodi`
   - RPC URL: `https://0xrpc.io/hoodi`
   - Chain ID: `560048`
   - Currency: `ETH`

2. **Lấy testnet ETH miễn phí**:
   - Tìm kiếm "Ethereum Hoodi faucet" trên Google
   - Hoặc tham gia Discord/Telegram của Hoodi để xin testnet ETH
   - Nhập địa chỉ ví MetaMask để nhận ETH

3. **Kiểm tra số dư**:
   - Chuyển MetaMask sang mạng "Ethereum Hoodi"
   - Xem số dư ETH trong ví
   - Cần ít nhất **0.01 ETH** để deploy

### Xem chi tiết hơn

Đọc file [DEPLOY_HOODI.md](DEPLOY_HOODI.md) để có hướng dẫn chi tiết hơn.

---

## 🎯 Sau khi deploy thành công

Contract address sẽ được lưu trong:
```
deployments/StudentFeedback-hoodi.json
```

Bạn có thể xem contract trên block explorer:
```
https://light-hoodi.beaconcha.in/address/YOUR_CONTRACT_ADDRESS
```
