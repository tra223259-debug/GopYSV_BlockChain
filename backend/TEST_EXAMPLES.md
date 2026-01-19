# 🧪 Test API Examples

## Các cách test API

### 1. Sử dụng Node.js Script

```bash
node test-api.js
```

Script này sẽ tự động test tất cả endpoints.

---

### 2. Sử dụng curl (Command Line)

#### Test server
```bash
curl http://localhost:3001/api/health
```

#### Kiểm tra kết nối blockchain
```bash
curl http://localhost:3001/api/blockchain/check
```

#### Lấy tất cả feedback
```bash
curl http://localhost:3001/api/feedbacks
```

#### Lấy feedback theo ID
```bash
curl http://localhost:3001/api/feedbacks/1
```

#### Tạo feedback mới
```bash
curl -X POST http://localhost:3001/api/feedbacks \
  -H "Content-Type: application/json" \
  -d "{
    \"maSinhVien\": \"SV001\",
    \"loaiGopY\": \"Học tập\",
    \"noiDung\": \"Test feedback\",
    \"linkHinhAnh\": \"\"
  }"
```

#### Cập nhật trạng thái (Admin)
```bash
curl -X PUT http://localhost:3001/api/feedbacks/1/status \
  -H "Content-Type: application/json" \
  -d "{\"trangThai\": 1}"
```

#### Lấy feedback theo trạng thái
```bash
curl http://localhost:3001/api/feedbacks/status/0
```

---

### 3. Sử dụng PowerShell

#### Test server
```powershell
Invoke-RestMethod -Uri "http://localhost:3001/api/health" -Method Get
```

#### Tạo feedback mới
```powershell
$body = @{
    maSinhVien = "SV001"
    loaiGopY = "Học tập"
    noiDung = "Test feedback từ PowerShell"
    linkHinhAnh = ""
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3001/api/feedbacks" `
  -Method Post `
  -Body $body `
  -ContentType "application/json"
```

#### Cập nhật trạng thái
```powershell
$body = @{ trangThai = 1 } | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3001/api/feedbacks/1/status" `
  -Method Put `
  -Body $body `
  -ContentType "application/json"
```

---

### 4. Sử dụng Postman

1. Import collection từ file hoặc tạo requests:

#### GET Health Check
- URL: `http://localhost:3001/api/health`
- Method: `GET`

#### POST Create Feedback
- URL: `http://localhost:3001/api/feedbacks`
- Method: `POST`
- Headers: `Content-Type: application/json`
- Body (raw JSON):
```json
{
  "maSinhVien": "SV001",
  "loaiGopY": "Học tập",
  "noiDung": "Test feedback",
  "linkHinhAnh": ""
}
```

#### PUT Update Status
- URL: `http://localhost:3001/api/feedbacks/1/status`
- Method: `PUT`
- Headers: `Content-Type: application/json`
- Body (raw JSON):
```json
{
  "trangThai": 1
}
```

---

### 5. Sử dụng JavaScript (Frontend)

```javascript
// Lấy tất cả feedback
async function getAllFeedbacks() {
  try {
    const response = await fetch('http://localhost:3001/api/feedbacks');
    const data = await response.json();
    console.log('Feedbacks:', data);
    return data;
  } catch (error) {
    console.error('Error:', error);
  }
}

// Tạo feedback mới
async function createFeedback() {
  try {
    const response = await fetch('http://localhost:3001/api/feedbacks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        maSinhVien: 'SV001',
        loaiGopY: 'Học tập',
        noiDung: 'Test feedback',
        linkHinhAnh: ''
      })
    });
    const data = await response.json();
    console.log('Created:', data);
    return data;
  } catch (error) {
    console.error('Error:', error);
  }
}

// Cập nhật trạng thái
async function updateStatus(id, status) {
  try {
    const response = await fetch(`http://localhost:3001/api/feedbacks/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ trangThai: status })
    });
    const data = await response.json();
    console.log('Updated:', data);
    return data;
  } catch (error) {
    console.error('Error:', error);
  }
}
```

---

## Expected Responses

### Success Response
```json
{
  "success": true,
  "message": "Thành công",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Mô tả lỗi",
  "error": "Chi tiết lỗi"
}
```

---

## 📝 Lưu ý

1. **Backend phải chạy** tại `http://localhost:3001`
2. **Hardhat Node phải chạy** tại `http://127.0.0.1:8545` (nếu muốn blockchain hoạt động)
3. Các endpoint **không cần authentication** (cho demo)
4. Endpoint cập nhật trạng thái sử dụng **Admin account** từ `.env`
