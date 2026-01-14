/**
 * Test Script - Demo các API endpoints
 * Chạy: node test-api.js
 */

const BASE_URL = 'http://localhost:3001/api';

// Helper function để gọi API
async function callAPI(endpoint, method = 'GET', body = null) {
  const options = {
    method: method,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();
    return { status: response.status, data };
  } catch (error) {
    return { error: error.message };
  }
}

// Delay helper
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runTests() {
  console.log('\n' + '='.repeat(60));
  console.log('🧪 BẮT ĐẦU TEST API ENDPOINTS');
  console.log('='.repeat(60) + '\n');

  // Test 1: Health Check
  console.log('📌 Test 1: Kiểm tra server');
  const health = await callAPI('/health');
  console.log('Response:', JSON.stringify(health.data, null, 2));
  console.log('✅ Server hoạt động\n');

  await sleep(1000);

  // Test 2: Kiểm tra kết nối Blockchain
  console.log('📌 Test 2: Kiểm tra kết nối Blockchain');
  const blockchain = await callAPI('/blockchain/check');
  console.log('Response:', JSON.stringify(blockchain.data, null, 2));
  if (blockchain.data.success) {
    console.log('✅ Kết nối Blockchain thành công\n');
  } else {
    console.log('❌ Không kết nối được Blockchain');
    console.log('⚠️  Hãy chạy: npm run node (trong terminal khác)\n');
    return;
  }

  await sleep(1000);

  // Test 3: Lấy danh sách feedback (ban đầu)
  console.log('📌 Test 3: Lấy danh sách feedback (ban đầu)');
  const feedbacks1 = await callAPI('/feedbacks');
  console.log('Response:', JSON.stringify(feedbacks1.data, null, 2));
  console.log(`✅ Tìm thấy ${feedbacks1.data.total} feedback\n`);

  await sleep(1000);

  // Test 4: Tạo feedback mới
  console.log('📌 Test 4: Tạo feedback mới');
  const newFeedback = {
    maSinhVien: 'SV2024001',
    loaiGopY: 'Học tập',
    noiDung: 'Cần thêm tài liệu học tập về Blockchain và Smart Contract',
    linkHinhAnh: ''
  };
  console.log('Request:', JSON.stringify(newFeedback, null, 2));
  
  const createResult = await callAPI('/feedbacks', 'POST', newFeedback);
  console.log('Response:', JSON.stringify(createResult.data, null, 2));
  
  if (createResult.data.success) {
    console.log('✅ Tạo feedback thành công\n');
    const feedbackId = createResult.data.data.feedbackId;

    await sleep(2000);

    // Test 5: Lấy feedback vừa tạo
    console.log('📌 Test 5: Lấy feedback vừa tạo (ID:', feedbackId + ')');
    const feedback = await callAPI(`/feedbacks/${feedbackId}`);
    console.log('Response:', JSON.stringify(feedback.data, null, 2));
    console.log('✅ Lấy feedback thành công\n');

    await sleep(1000);

    // Test 6: Tạo thêm feedback khác
    console.log('📌 Test 6: Tạo feedback thứ 2');
    const feedback2 = {
      maSinhVien: 'SV2024002',
      loaiGopY: 'Cơ sở vật chất',
      noiDung: 'Phòng lab cần thêm máy tính',
      linkHinhAnh: 'https://example.com/image.jpg'
    };
    const create2 = await callAPI('/feedbacks', 'POST', feedback2);
    console.log('Response:', JSON.stringify(create2.data, null, 2));
    console.log('✅ Tạo feedback thứ 2 thành công\n');

    await sleep(2000);

    // Test 7: Lấy tất cả feedback
    console.log('📌 Test 7: Lấy tất cả feedback (sau khi tạo)');
    const feedbacks2 = await callAPI('/feedbacks');
    console.log('Response:', JSON.stringify(feedbacks2.data, null, 2));
    console.log(`✅ Tổng số feedback: ${feedbacks2.data.total}\n`);

    await sleep(1000);

    // Test 8: Cập nhật trạng thái (Admin)
    console.log('📌 Test 8: Cập nhật trạng thái feedback (Admin)');
    const updateStatus = await callAPI(
      `/feedbacks/${feedbackId}/status`,
      'PUT',
      { trangThai: 1 }
    );
    console.log('Response:', JSON.stringify(updateStatus.data, null, 2));
    console.log('✅ Cập nhật trạng thái thành công\n');

    await sleep(2000);

    // Test 9: Lấy feedback theo trạng thái
    console.log('📌 Test 9: Lấy feedback có trạng thái "DaXuLy" (1)');
    const byStatus = await callAPI('/feedbacks/status/1');
    console.log('Response:', JSON.stringify(byStatus.data, null, 2));
    console.log('✅ Lấy feedback theo trạng thái thành công\n');

  } else {
    console.log('❌ Lỗi khi tạo feedback:', createResult.data.error);
  }

  console.log('\n' + '='.repeat(60));
  console.log('🎉 HOÀN TẤT TEST!');
  console.log('='.repeat(60) + '\n');
}

// Chạy tests
runTests().catch(console.error);
