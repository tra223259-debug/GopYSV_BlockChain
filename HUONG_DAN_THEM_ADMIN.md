# 🛡️ HƯỚNG DẪN THÊM ADMIN

Có **2 cách** để thêm admin vào hệ thống:

---

## ✅ **Cách 1: Thêm Admin qua Smart Contract (Khuyến nghị)**

### **Ưu điểm:**
- ✅ An toàn, phi tập trung
- ✅ Lưu trữ trên blockchain, không ai sửa được
- ✅ Kiểm tra quyền tự động từ contract
- ✅ Có thể thêm/xóa admin động

### **Nhược điểm:**
- ⚠️ Cần compile và deploy lại contract
- ⚠️ Tốn gas fee khi thêm/xóa admin
- ⚠️ Phải cập nhật ABI frontend

---

## 📝 **Các bước thực hiện:**

### **Bước 1: Compile Contract mới**

Contract đã được cập nhật với các function:
- `mapping(address => bool) public isAdmin` - Lưu danh sách admin
- `function addAdmin(address)` - Thêm admin mới
- `function removeAdmin(address)` - Xóa admin
- `modifier onlyAdmin()` - Kiểm tra quyền admin từ contract

Chạy lệnh compile:

```bash
npx hardhat compile
```

### **Bước 2: Deploy lại Contract lên Hoodi Testnet**

```bash
npx hardhat run scripts/deploy.js --network hoodi
```

**Lưu ý:** Contract address mới sẽ khác, cần cập nhật vào `frontend/src/utils/contractConfig.json`

### **Bước 3: Cập nhật ABI trong Frontend**

Sau khi deploy, ABI sẽ được tự động tạo trong `artifacts/`. Copy ABI mới vào frontend:

```powershell
# Windows PowerShell
$abi = Get-Content artifacts/contracts/StudentFeedback.sol/StudentFeedback.json | ConvertFrom-Json
$config = Get-Content frontend/src/utils/contractConfig.json | ConvertFrom-Json
$config.contractABI = $abi.abi
$config.contractAddress = "0x..." # <-- Địa chỉ contract mới
$config | ConvertTo-Json -Depth 100 | Set-Content frontend/src/utils/contractConfig.json
```

### **Bước 4: Thêm Admin mới**

Sửa file `scripts/add-admin.js`:

```javascript
const newAdminAddress = "0x123..."; // <-- Thay địa chỉ ví admin mới vào đây
```

Chạy script (phải dùng ví admin chính):

```bash
npx hardhat run scripts/add-admin.js --network hoodi
```

### **Bước 5: Kiểm tra**

Kiểm tra xem admin mới đã được thêm chưa:

```bash
npx hardhat console --network hoodi
```

Trong console:

```javascript
const contract = await ethers.getContractAt("StudentFeedback", "0x...");
await contract.isAdmin("0x123..."); // Trả về true nếu là admin
```

---


## 🚀 **Tóm tắt:**

1. **Compile** contract mới: `npx hardhat compile`
2. **Deploy** contract: `npx hardhat run scripts/deploy.js --network hoodi`
3. **Cập nhật** ABI và contract address trong frontend
4. **Thêm admin**: Sửa `scripts/add-admin.js` và chạy
5. **Test**: Kết nối ví admin mới và thử truy cập `/admin`

---

✅ Đã hoàn thành! Admin mới có thể quản lý feedback rồi! 🎉
