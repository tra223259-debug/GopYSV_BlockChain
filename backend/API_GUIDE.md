# 📚 API Guide - Frontend Gọi Blockchain: Qua Backend hay Trực Tiếp?

## 🤔 Câu hỏi quan trọng

Khi xây dựng ứng dụng Blockchain (DApp), có 2 cách tiếp cận chính:

1. **Backend làm trung gian** (Backend sends transactions)
2. **Frontend gọi trực tiếp** (Frontend sends transactions via Web3/MetaMask)

## 📊 So sánh 2 cách tiếp cận

### Cách 1: Backend Làm Trung Gian (Đang sử dụng)

```
User → Frontend → Backend API → Smart Contract → Blockchain
```

#### ✅ Ưu điểm:

1. **UX tốt hơn cho người dùng thông thường**
   - Không cần cài đặt ví (MetaMask)
   - Không cần hiểu về blockchain
   - Không phải confirm transaction
   - Không phải trả gas fee

2. **Kiểm soát tốt hơn**
   - Backend validate dữ liệu trước khi gửi
   - Có thể log và theo dõi mọi transaction
   - Xử lý lỗi tập trung
   - Dễ integrate với hệ thống hiện tại

3. **Phù hợp cho**
   - Internal tools, admin systems
   - MVP/Demo nhanh
   - Ứng dụng cho người dùng không tech-savvy
   - Hybrid systems (blockchain + traditional DB)

#### ❌ Nhược điểm:

1. **Kém phi tập trung**
   - Backend trở thành "single point of control"
   - Mất đi lợi ích chính của blockchain
   - Không thực sự trustless

2. **Vấn đề bảo mật**
   - Backend phải lưu private keys (nguy hiểm!)
   - Nếu backend bị hack, tất cả bị ảnh hưởng
   - Cần bảo mật cao cho server

3. **Chi phí vận hành**
   - Backend phải trả gas fee cho tất cả transactions
   - Cần quản lý ETH balance
   - Có thể tốn nhiều chi phí

4. **Không xác thực được người gửi thực sự**
   - Smart contract chỉ thấy địa chỉ backend
   - Mất tính minh bạch

---

### Cách 2: Frontend Gọi Trực Tiếp (Recommended cho Production)

```
User → Frontend + MetaMask → Smart Contract → Blockchain
```

#### ✅ Ưu điểm:

1. **Phi tập trung thực sự**
   - Đúng triết lý blockchain
   - Trustless - không cần tin backend
   - Mọi transaction đều minh bạch

2. **Bảo mật hơn**
   - User tự quản lý private key
   - Backend không giữ key nào
   - Mỗi user chịu trách nhiệm ví của mình

3. **Không tốn chi phí gas cho backend**
   - User tự trả gas fee
   - Backend không cần quản lý ETH

4. **Xác thực người gửi**
   - Smart contract biết chính xác ai gửi
   - Có thể implement role-based access
   - Audit trail rõ ràng

#### ❌ Nhược điểm:

1. **UX phức tạp hơn**
   - User phải cài MetaMask
   - Phải có ETH để trả gas
   - Phải confirm transaction (chậm hơn)
   - Learning curve cao hơn

2. **Khó validate trước**
   - Không validate được dữ liệu trước khi gửi
   - User có thể waste gas nếu transaction fail

3. **Dependency vào ví**
   - Phụ thuộc MetaMask/wallet extension
   - Mobile experience khó hơn
   - Không hoạt động trên mọi browser

---

## 🎯 Khuyến nghị Best Practice

### Dùng Backend (Cách 1) khi:

- ✅ Demo/MVP nhanh
- ✅ Internal tools, admin dashboard
- ✅ Ứng dụng cho non-crypto users
- ✅ Cần tích hợp với hệ thống hiện có
- ✅ Private/permissioned blockchain

### Dùng Frontend Direct (Cách 2) khi:

- ✅ Public DApp production
- ✅ Cần trustless và phi tập trung thực sự
- ✅ Target audience là crypto users
- ✅ Tokenomics/NFT projects
- ✅ Mainnet deployment

---

## 🔄 Giải pháp Hybrid (Recommended!)

Kết hợp cả 2 để có lợi ích của cả 2:

```javascript
// Backend: Validate + đọc dữ liệu
GET /api/feedbacks           → Backend đọc từ blockchain
POST /api/feedbacks/validate → Backend validate dữ liệu

// Frontend: Gửi transaction
createFeedback() → MetaMask ký và gửi transaction
```

### Workflow:

1. **User nhập form** trên Frontend
2. **Frontend gọi Backend** để validate dữ liệu
3. Nếu valid, **Frontend dùng MetaMask** để ký và gửi transaction
4. Sau khi transaction confirmed, **Backend sync** dữ liệu

#### Ưu điểm Hybrid:

- ✅ Phi tập trung (user tự ký transaction)
- ✅ Validate trước → ít waste gas
- ✅ Backend không giữ private keys
- ✅ Best of both worlds

---

## 💻 Code Example

### Cách 1: Backend Sends Transaction (Current)

```javascript
// Frontend
async function createFeedback(data) {
  const response = await fetch('http://localhost:3001/api/feedbacks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return response.json();
}

// Backend handles everything
```

### Cách 2: Frontend Sends Transaction

```javascript
// Frontend với ethers.js và MetaMask
import { ethers } from 'ethers';

async function createFeedback(data) {
  // Kết nối MetaMask
  const provider = new ethers.BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  
  // Kết nối contract
  const contract = new ethers.Contract(
    CONTRACT_ADDRESS,
    CONTRACT_ABI,
    signer
  );
  
  // Gửi transaction (user confirm trong MetaMask)
  const tx = await contract.createFeedback(
    data.maSinhVien,
    data.loaiGopY,
    data.noiDung,
    data.linkHinhAnh || ''
  );
  
  // Đợi confirmation
  const receipt = await tx.wait();
  return receipt;
}
```

### Cách 3: Hybrid Approach

```javascript
// Frontend
async function createFeedback(data) {
  // Bước 1: Validate qua backend
  const validation = await fetch('http://localhost:3001/api/feedbacks/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  
  if (!validation.ok) {
    throw new Error('Dữ liệu không hợp lệ');
  }
  
  // Bước 2: User tự gửi transaction qua MetaMask
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
  
  const tx = await contract.createFeedback(
    data.maSinhVien,
    data.loaiGopY,
    data.noiDung,
    data.linkHinhAnh || ''
  );
  
  return await tx.wait();
}
```

---

## 🔐 Security Best Practices

### Nếu dùng Backend (Cách 1):

1. **KHÔNG BAO GIỜ** commit private keys vào Git
2. Dùng environment variables (`.env`)
3. Trong production: dùng secret management (AWS Secrets, Azure Key Vault)
4. Rotate keys định kỳ
5. Monitor gas spending
6. Implement rate limiting
7. Chỉ dùng cho testnet hoặc private chain

### Nếu dùng Frontend (Cách 2):

1. Validate input trước khi gửi
2. Estimate gas trước để tránh out-of-gas
3. Hiển thị transaction status cho user
4. Handle errors gracefully
5. Test kỹ trên testnet

---

## 📈 Decision Matrix

| Tiêu chí | Backend | Frontend | Hybrid |
|----------|---------|----------|---------|
| Phi tập trung | ❌ | ✅ | ✅ |
| UX đơn giản | ✅ | ❌ | ⚠️ |
| Bảo mật | ❌ | ✅ | ✅ |
| Chi phí gas | Backend trả | User trả | User trả |
| Validation | ✅ | ❌ | ✅ |
| Production ready | ❌ | ✅ | ✅ |
| Độ phức tạp | Thấp | Trung bình | Cao |

---

## 🎓 Kết luận cho Đề tài

### Cho môi trường học tập/demo:
**→ Dùng Cách 1 (Backend)** vì:
- Dễ demo và trình bày
- Không cần người xem cài MetaMask
- Focus vào Smart Contract logic
- Đã implement sẵn

### Nếu triển khai thực tế:
**→ Nên chuyển sang Cách 2 hoặc Hybrid** vì:
- Đúng nguyên tắc blockchain
- Bảo mật hơn
- Production-grade architecture

---

## 📝 API Endpoints Hiện tại

### GET /api/feedbacks
Lấy tất cả feedback từ Smart Contract.

**Request:**
```bash
curl http://localhost:3001/api/feedbacks
```

**Response:**
```json
{
  "success": true,
  "message": "Lấy danh sách feedback thành công",
  "data": [
    {
      "id": 1,
      "maSinhVien": "SV001",
      "loaiGopY": "Học tập",
      "noiDung": "Cần thêm tài liệu học tập",
      "linkHinhAnh": "",
      "trangThai": 0,
      "trangThaiText": "DangXemXet",
      "thoiGianTao": 1704988800,
      "nguoiGui": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
    }
  ],
  "total": 1
}
```

---

### POST /api/feedbacks
Tạo feedback mới (Backend gửi transaction).

**Request:**
```bash
curl -X POST http://localhost:3001/api/feedbacks \
  -H "Content-Type: application/json" \
  -d '{
    "maSinhVien": "SV001",
    "loaiGopY": "Học tập",
    "noiDung": "Góp ý về chương trình học",
    "linkHinhAnh": "https://example.com/image.jpg"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Tạo feedback thành công",
  "data": {
    "feedbackId": 1,
    "transactionHash": "0xabc123...",
    "blockNumber": 12345,
    "gasUsed": "234567"
  }
}
```

**Lưu ý:**
- Backend sử dụng Test User account để gửi transaction
- Backend trả gas fee
- Không cần MetaMask
- ⚠️ **Chỉ phù hợp cho demo/development**

---

### GET /api/feedbacks/:id
Lấy feedback theo ID.

**Request:**
```bash
curl http://localhost:3001/api/feedbacks/1
```

---

### PUT /api/feedbacks/:id/status
Cập nhật trạng thái (Admin only).

**Request:**
```bash
curl -X PUT http://localhost:3001/api/feedbacks/1/status \
  -H "Content-Type: application/json" \
  -d '{"trangThai": 1}'
```

**Trạng thái:**
- `0` = DangXemXet
- `1` = DaXuLy
- `2` = TuChoi

---

### GET /api/feedbacks/status/:status
Lấy feedback theo trạng thái.

**Request:**
```bash
curl http://localhost:3001/api/feedbacks/status/0
```

---

## 🚀 Next Steps

Nếu muốn chuyển sang Frontend Direct:

1. Tạo thêm folder `frontend/`
2. Cài đặt ethers.js: `npm install ethers`
3. Integrate MetaMask
4. Copy ABI và Contract Address
5. Implement Web3 connection
6. Build UI với React/Vue/vanilla JS

Backend vẫn giữ để:
- Đọc dữ liệu (read-only)
- Validate trước khi gửi
- Cache và optimize queries
- Serve static files
