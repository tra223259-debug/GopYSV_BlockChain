/**
 * Server Backend - Node.js + Express
 * Kết nối và tương tác với Smart Contract StudentFeedback
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const blockchainUtils = require('./utils/blockchain');
const feedbackRoutes = require('./routes/feedback.routes');

// Khởi tạo Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors()); // Cho phép CORS để Frontend có thể gọi API
app.use(bodyParser.json()); // Parse JSON request body
app.use(bodyParser.urlencoded({ extended: true })); // Parse URL-encoded data

// Middleware log requests
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ============================================
// ROUTES - API ENDPOINTS
// ============================================

/**
 * Route kiểm tra server hoạt động
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Backend server đang hoạt động',
    timestamp: new Date().toISOString()
  });
});

/**
 * Route kiểm tra kết nối đến Smart Contract
 * GET /api/blockchain/check
 */
app.get('/api/blockchain/check', async (req, res) => {
  try {
    const result = await blockchainUtils.checkConnection();
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi kiểm tra kết nối Blockchain',
      error: error.message
    });
  }
});

// Feedback Routes
app.use('/api/feedbacks', feedbackRoutes);

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint không tồn tại'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err);
  res.status(500).json({
    success: false,
    message: 'Lỗi server',
    error: err.message
  });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, async () => {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 BACKEND SERVER STARTED');
  console.log('='.repeat(60));
  console.log(`📍 Server đang chạy tại: http://localhost:${PORT}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('='.repeat(60));
  
  // Kiểm tra kết nối Blockchain khi khởi động
  console.log('\n🔍 Đang kiểm tra kết nối đến Smart Contract...');
  const connectionStatus = await blockchainUtils.checkConnection();
  
  if (connectionStatus.success) {
    console.log('✅ Kết nối Blockchain thành công!');
    console.log('   Contract Address:', connectionStatus.data.contractAddress);
    console.log('   Admin:', connectionStatus.data.admin);
    console.log('   Total Feedbacks:', connectionStatus.data.totalFeedbacks);
  } else {
    console.log('❌ Không thể kết nối đến Smart Contract!');
    console.log('   Error:', connectionStatus.error);
    console.log('\n⚠️  Lưu ý: Hãy đảm bảo Hardhat Node đang chạy!');
    console.log('   Chạy lệnh: npm run node (trong terminal khác)');
  }
  
  console.log('\n📚 API Endpoints có sẵn:');
  console.log('   GET  /api/health                    - Kiểm tra server');
  console.log('   GET  /api/blockchain/check          - Kiểm tra kết nối blockchain');
  console.log('   GET  /api/feedbacks                 - Lấy tất cả feedback');
  console.log('   GET  /api/feedbacks/:id             - Lấy feedback theo ID');
  console.log('   POST /api/feedbacks                 - Tạo feedback mới');
  console.log('   PUT  /api/feedbacks/:id/status      - Cập nhật trạng thái (Admin)');
  console.log('\n' + '='.repeat(60) + '\n');
});
