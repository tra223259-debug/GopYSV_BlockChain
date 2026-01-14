# 📊 GIẢI THÍCH LUỒNG DỮ LIỆU TRONG DỰ ÁN

## 🎯 **LUỒNG CHÍNH: Sinh viên gửi feedback**

### **Bước 1: Sinh viên điền form và bấm "Gửi góp ý"** 📝
- **Diễn ra ở đâu:** Trình duyệt (Frontend ReactJS)
- **File:** `frontend/src/components/FeedbackForm.jsx`
- **Dữ liệu:** 
  - Mã sinh viên: "2021001"
  - Loại góp ý: "Cơ sở vật chất"
  - Nội dung: "Phòng học cần thêm máy lạnh"
  - Link hình ảnh (tùy chọn)

### **Bước 2: ReactJS xử lý và chuẩn bị giao dịch** ⚙️
- **File xử lý:** `frontend/src/hooks/useContract.js` - Hàm `createFeedback()`
- **Việc làm:**
  ```javascript
  // ReactJS tạo một "transaction request" (yêu cầu giao dịch)
  const tx = await contract.createFeedback(
    maSinhVien,
    loaiGopY,
    noiDung,
    linkHinhAnh
  );
  ```
- **Lưu ý quan trọng:** 
  - Ở bước này dữ liệu CHƯA lên blockchain
  - Chỉ mới tạo "đơn xin gửi" thôi!

### **Bước 3: MetaMask xuất hiện và yêu cầu xác nhận** 🦊
- **MetaMask popup hiện lên với thông tin:**
  - ✅ Bạn đang gửi giao dịch đến contract: `0x5FbDB...`
  - ✅ Hàm được gọi: `createFeedback`
  - ✅ Gas fee (phí xử lý): ~0.001 ETH
  - ✅ Dữ liệu: (mã SV, loại góp ý, nội dung...)

- **MetaMask làm gì:**
  1. **Mã hóa dữ liệu** thành transaction data (hex)
  2. **Ký số** (digital signature) bằng private key của ví
  3. Chờ sinh viên bấm "Confirm" hoặc "Reject"

- **Nếu sinh viên bấm Reject:** 
  - ❌ Dừng lại, không có gì xảy ra
  - Dữ liệu KHÔNG lên blockchain

- **Nếu sinh viên bấm Confirm:**
  - ✅ Chuyển sang Bước 4

### **Bước 4: Giao dịch được gửi lên Blockchain Network** 🌐
- **MetaMask gửi transaction đã ký đến:**
  - **Hardhat Network** (localhost:8545) - Trong môi trường dev của bạn
  - **Hoặc Ethereum Mainnet/Testnet** - Nếu deploy lên mạng thật

- **Transaction đi vào "mempool":**
  - Mempool = Bể chứa các giao dịch chờ xử lý
  - Giống như hàng đợi ATM, ai đến trước được xử lý trước

- **ReactJS nhận Transaction Hash ngay lập tức:**
  ```javascript
  // Hash dài 66 ký tự, ví dụ:
  // 0x1a2b3c4d5e6f789...
  const tx = await contract.createFeedback(...);
  console.log("Transaction Hash:", tx.hash);
  ```
- **Lưu ý:** 
  - Có hash ≠ đã lưu thành công
  - Hash chỉ là "mã vận đơn" để tracking thôi!

### **Bước 5: Miner/Validator xử lý và đào block** ⛏️
- **Ai làm việc này:**
  - **Hardhat Network:** Tự động mine ngay lập tức
  - **Ethereum Mainnet:** Validators thật sự (miners)

- **Quá trình:**
  1. Lấy transaction từ mempool
  2. Thực thi code trong Smart Contract `StudentFeedback.sol`
  3. Kiểm tra validation (maSinhVien có rỗng không? Gas có đủ không?)
  4. **Ghi dữ liệu vào State Variable** của contract
  5. Đóng gói vào Block mới
  6. Thêm block vào Blockchain

- **Thời gian:**
  - Hardhat: ~1-2 giây
  - Ethereum Mainnet: ~12-15 giây
  - Ethereum Testnet: ~15-30 giây

### **Bước 6: Chờ confirmation (xác nhận block)** ⏱️
- **ReactJS chờ block được confirm:**
  ```javascript
  await tx.wait(); // Chờ 1 confirmation
  // Hoặc
  await tx.wait(3); // Chờ 3 confirmations (an toàn hơn)
  ```

- **Confirmation là gì:**
  - 1 confirmation = Block đã được thêm vào chain
  - 3 confirmations = Có thêm 2 block nữa được thêm sau đó
  - Càng nhiều confirmation = Càng khó bị đảo ngược

### **Bước 7: ✅ DỮ LIỆU ĐÃ VĨNH VIỄN TRÊN BLOCKCHAIN!**
- **Lúc này:**
  - ✅ Dữ liệu nằm trong **contract state** tại địa chỉ `0x5FbDB...`
  - ✅ Không ai có thể xóa hoặc sửa (trừ Admin gọi hàm `updateStatus`)
  - ✅ Có thể đọc bằng `getAllFeedbacks()` hoặc `getFeedbackById()`
  - ✅ Mọi node trong network đều có bản sao

- **ReactJS nhận kết quả:**
  ```javascript
  const receipt = await tx.wait();
  console.log("✅ Lưu thành công!");
  console.log("Block number:", receipt.blockNumber);
  console.log("Gas used:", receipt.gasUsed);
  ```

- **Hiển thị cho người dùng:**
  - "✅ Góp ý đã được gửi thành công!"
  - "📝 Mã góp ý của bạn: #42"
  - "🔗 Transaction: 0x1a2b3c..."

---

## 🖥️ **VAI TRÒ CỦA NODE.JS BACKEND**

### **Trong dự án này:**
Backend Node.js (Express) có **2 lựa chọn sử dụng:**

### **🅰️ Cách 1: Frontend gọi TRỰC TIẾP vào Blockchain (Cách bạn đang dùng)**
```
Sinh viên → ReactJS → MetaMask → Blockchain → Smart Contract
                ↓
           Nhận kết quả trực tiếp
```

**Backend làm gì?**
- ❌ **KHÔNG tham gia** vào luồng gửi feedback
- ✅ Chỉ là **phương án dự phòng** nếu không muốn dùng MetaMask
- ✅ Có thể dùng để **đọc dữ liệu** (GET /api/feedbacks) cho mobile app
- ✅ Có thể dùng để **cache** dữ liệu (giảm RPC calls)

**Ưu điểm:**
- ⚡ Nhanh hơn (không qua trung gian)
- 🔐 An toàn hơn (user ký transaction bằng ví riêng)
- 🎯 Phi tập trung hoàn toàn

**Nhược điểm:**
- 🦊 Bắt buộc có MetaMask
- 💰 User phải trả gas fee
- 📱 Khó dùng cho mobile app

### **🅱️ Cách 2: Frontend gọi qua Backend (Không dùng trong project này)**
```
Sinh viên → ReactJS → Node.js Backend → Blockchain → Smart Contract
                                   ↓
                          Server ký transaction bằng private key
```

**Backend làm gì?**
- ✅ Nhận request từ ReactJS
- ✅ **TỰ KÝ transaction** bằng private key của Admin
- ✅ Gửi lên blockchain
- ✅ Trả kết quả về cho ReactJS

**Ưu điểm:**
- ✅ Không cần MetaMask
- ✅ User không mất gas fee (server trả)
- ✅ Dễ dùng cho mọi thiết bị

**Nhược điểm:**
- 🔐 Kém an toàn (server giữ private key)
- 🏢 Tập trung hóa (phụ thuộc server)
- 💸 Server phải trả toàn bộ gas fee

**Đã có code mẫu tại:**
- `backend/controllers/feedbackController.js`
- `backend/API_GUIDE.md`

---

## 📊 **SO SÁNH 2 LUỒNG**

| Khía cạnh | Frontend trực tiếp (Đang dùng) | Qua Backend |
|-----------|-------------------------------|-------------|
| **MetaMask** | Bắt buộc | Không cần |
| **Gas fee** | User trả | Server trả |
| **Bảo mật** | Cao (user giữ key) | Thấp (server giữ key) |
| **Tốc độ** | Nhanh | Chậm hơn |
| **Phân quyền** | User tự ký | Server ký thay |
| **Mobile** | Khó | Dễ |

---

## 🔍 **VÍ DỤ CỤ THỂ VỚI TIMELINE**

### **Thời điểm 00:00:00.000 - User bấm "Gửi góp ý"**
```
📝 ReactJS:
   - Validate form (mã SV, nội dụng không rỗng)
   - Gọi useContract.createFeedback()
   - Loading = true
```

### **00:00:00.050 - ethers.js chuẩn bị transaction**
```
📦 Ethers.js:
   - Encode function call thành data hex
   - Estimate gas: 150,000 units
   - Get current gas price: 2 gwei
   - Tạo transaction object
```

### **00:00:00.100 - MetaMask popup xuất hiện**
```
🦊 MetaMask:
   - Hiển thị thông tin giao dịch
   - Chờ user confirm...
```

### **00:00:05.000 - User bấm "Confirm"**
```
🦊 MetaMask:
   - Lấy private key từ encrypted vault
   - Ký transaction (ECDSA signature)
   - Gửi signed tx đến RPC: http://127.0.0.1:8545
```

### **00:00:05.020 - Hardhat Network nhận transaction**
```
⛏️ Hardhat:
   - Transaction vào mempool
   - Auto-mine block ngay lập tức
   - Thực thi StudentFeedback.createFeedback()
   - feedbackCount++ (từ 0 → 1)
   - Lưu vào mapping: feedbacks[1] = Feedback{...}
   - Emit event: FeedbackCreated(1, ...)
   - Block #123 được tạo
```

### **00:00:05.100 - Transaction confirmed**
```
✅ ReactJS:
   - tx.wait() return receipt
   - Loading = false
   - Hiển thị: "✅ Thành công! Mã góp ý: #1"
   - Lưu transaction hash: 0x1a2b3c4d...
```

### **00:00:05.200 - ĐÃ VĨNH VIỄN TRÊN BLOCKCHAIN**
```
🔗 Blockchain:
   - Dữ liệu trong Block #123
   - Contract state đã update
   - Mọi node đều đồng bộ
   - KHÔNG THỂ XÓA hoặc SỬA (immutable)
```

---

## 💡 **TÓM TẮT NGẮN GỌN**

1. **User bấm Gửi** → ReactJS chuẩn bị transaction
2. **MetaMask popup** → User xác nhận và ký
3. **Gửi lên network** → Vào mempool chờ xử lý
4. **Miner đào block** → Thực thi smart contract code
5. **Block được thêm** → **DỮ LIỆU VĨNH VIỄN** ✅
6. **ReactJS nhận kết quả** → Hiển thị thông báo

**Node.js Backend:** Là phương án dự phòng, KHÔNG bắt buộc trong kiến trúc hiện tại. Chỉ hữu ích nếu muốn:
- Không dùng MetaMask
- Server trả gas fee thay user
- Cache dữ liệu cho API

**Dữ liệu vĩnh viễn khi nào:** Ngay sau khi `tx.wait()` return, tức là block đã được confirm!

---

## 🎨 **SƠ ĐỒ LUỒNG DỮ LIỆU**

```
┌─────────────┐
│  Sinh viên  │
│  điền form  │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────┐
│         ReactJS (FeedbackForm)          │
│  - Validate dữ liệu                     │
│  - Gọi useContract.createFeedback()     │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│      ethers.js (useContract hook)       │
│  - Tạo transaction request              │
│  - Estimate gas                         │
│  - Encode function call                 │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│            MetaMask Popup               │
│  - Hiển thị thông tin tx                │
│  - Chờ user CONFIRM hoặc REJECT         │
└──────────────────┬──────────────────────┘
                   │ (User bấm Confirm)
                   ▼
┌─────────────────────────────────────────┐
│             MetaMask Sign               │
│  - Lấy private key từ wallet            │
│  - Ký transaction (ECDSA)               │
│  - Gửi signed tx lên network            │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│        Blockchain Network RPC           │
│  - Nhận signed transaction              │
│  - Đưa vào mempool                      │
│  - Chờ miner xử lý                      │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│          Miner/Validator                │
│  - Lấy tx từ mempool                    │
│  - Thực thi Smart Contract code         │
│  - Validate logic                       │
│  - Ghi vào contract state               │
│  - Tạo block mới                        │
└──────────────────┬──────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────┐
│   ✅ BLOCKCHAIN (Immutable Storage)     │
│  - Dữ liệu trong contract state         │
│  - Block #123 với tx hash               │
│  - Mọi node đồng bộ                     │
│  - VĨNH VIỄN, không thể xóa             │
└──────────────────┬──────────────────────┘
                   │ (Receipt)
                   ▼
┌─────────────────────────────────────────┐
│         ReactJS nhận kết quả            │
│  - tx.wait() return receipt             │
│  - Hiển thị thông báo thành công        │
│  - Có thể đọc lại bằng getAllFeedbacks()│
└─────────────────────────────────────────┘
```

---

## 📚 **CÁC KHÁI NIỆM QUAN TRỌNG**

### **1. Transaction Hash**
- Mã định danh duy nhất cho mỗi transaction
- Dài 66 ký tự (bắt đầu bằng 0x)
- Dùng để tracking trạng thái transaction
- Có thể xem chi tiết trên Block Explorer

### **2. Gas & Gas Fee**
- **Gas:** Đơn vị đo "công việc" cần thực hiện
- **Gas Price:** Giá mỗi đơn vị gas (tính bằng gwei)
- **Gas Fee = Gas Used × Gas Price**
- Ví dụ: 150,000 gas × 2 gwei = 0.0003 ETH

### **3. Mempool**
- "Memory Pool" - bể chứa các transaction chờ xử lý
- Transaction ở đây CHƯA được confirm
- Miner chọn tx có gas price cao để xử lý trước

### **4. Block Confirmation**
- 1 confirmation = Block chứa tx đã được thêm vào chain
- 3-6 confirmations = An toàn, khó bị đảo ngược
- 12+ confirmations = Cực kỳ an toàn

### **5. Smart Contract State**
- Dữ liệu lưu trong contract (mapping, array, variables)
- Mỗi lần gọi function làm thay đổi state = 1 transaction
- State được replicate trên tất cả nodes
- Immutable - không thể xóa hoặc sửa ngược quá khứ

---

## ❓ **CÂU HỎI THƯỜNG GẶP**

### **Q1: Tại sao phải chờ confirmation? Có tx hash rồi mà?**
**A:** Transaction hash chỉ là "mã vận đơn", không đảm bảo đã lưu thành công. Phải chờ block được mine và thêm vào chain thì mới thật sự vĩnh viễn.

### **Q2: Nếu user từ chối MetaMask thì sao?**
**A:** Transaction không được gửi, dữ liệu KHÔNG lên blockchain, tất cả dừng lại ở bước 3.

### **Q3: Có thể xóa feedback sau khi đã lưu không?**
**A:** KHÔNG thể xóa. Dữ liệu trên blockchain là immutable. Chỉ có thể thay đổi trạng thái (Pending → Approved/Rejected) qua hàm `updateStatus()`.

### **Q4: Tại sao không lưu hình ảnh trực tiếp lên blockchain?**
**A:** Lưu file lên blockchain cực kỳ đắt (1 MB ~ hàng nghìn USD gas fee). Chỉ lưu link đến storage như IPFS, AWS S3, Google Drive.

### **Q5: Backend có cần thiết không?**
**A:** KHÔNG bắt buộc nếu dùng MetaMask. Chỉ cần khi:
- Muốn app chạy không cần MetaMask
- Server trả gas fee thay user
- Cần cache dữ liệu cho mobile app

### **Q6: Hardhat Network và Ethereum Mainnet khác gì?**
**A:** 
- **Hardhat:** Local, dev only, free, instant mining
- **Mainnet:** Public, real money, real miners, ~15s/block

---

## 🔗 **TÀI LIỆU THAM KHẢO**

- Smart Contract: `contracts/StudentFeedback.sol`
- Frontend Hook: `frontend/src/hooks/useContract.js`
- Wallet Hook: `frontend/src/hooks/useWallet.js`
- Backend API: `backend/API_GUIDE.md`
- Form Component: `frontend/src/components/FeedbackForm.jsx`
- Admin Dashboard: `frontend/src/components/AdminDashboard.jsx`
