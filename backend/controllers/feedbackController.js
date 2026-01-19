/**
 * Feedback Controller
 * Xử lý các API liên quan đến feedback
 */

const blockchainUtils = require('../utils/blockchain');

/**
 * GET /api/feedbacks
 * Lấy tất cả feedback từ Smart Contract
 * 
 * @description
 * API này gọi hàm getAllFeedbacks() từ Smart Contract
 * Không cần authentication vì đây là hàm VIEW (chỉ đọc dữ liệu)
 * 
 * @returns {Object} Danh sách feedback với format:
 * {
 *   success: true,
 *   message: "...",
 *   data: [...],
 *   total: number
 * }
 */
const getAllFeedbacks = async (req, res) => {
  try {
    console.log('📋 Đang lấy danh sách feedback từ Smart Contract...');
    
    // Gọi hàm từ blockchain utils
    const result = await blockchainUtils.getAllFeedbacks();
    
    if (result.success) {
      console.log(`✅ Lấy thành công ${result.total} feedback`);
      res.json({
        success: true,
        message: 'Lấy danh sách feedback thành công',
        data: result.data,
        total: result.total
      });
    } else {
      console.error('❌ Lỗi khi lấy feedback:', result.error);
      res.status(500).json({
        success: false,
        message: 'Không thể lấy danh sách feedback',
        error: result.error
      });
    }
  } catch (error) {
    console.error('❌ Exception khi lấy danh sách feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy danh sách feedback',
      error: error.message
    });
  }
};

/**
 * GET /api/feedbacks/:id
 * Lấy thông tin chi tiết một feedback theo ID
 * 
 * @param {number} id - ID của feedback (từ URL params)
 */
const getFeedbackById = async (req, res) => {
  try {
    const feedbackId = parseInt(req.params.id);
    
    // Validate ID
    if (isNaN(feedbackId) || feedbackId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'ID không hợp lệ. ID phải là số nguyên dương.'
      });
    }

    console.log(`📋 Đang lấy feedback #${feedbackId}...`);
    const result = await blockchainUtils.getFeedbackById(feedbackId);
    
    if (result.success) {
      console.log(`✅ Lấy thành công feedback #${feedbackId}`);
      res.json({
        success: true,
        message: 'Lấy thông tin feedback thành công',
        data: result.data
      });
    } else {
      console.error(`❌ Không tìm thấy feedback #${feedbackId}`);
      res.status(404).json({
        success: false,
        message: `Không tìm thấy feedback với ID ${feedbackId}`,
        error: result.error
      });
    }
  } catch (error) {
    console.error('❌ Exception khi lấy feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy thông tin feedback',
      error: error.message
    });
  }
};

/**
 * POST /api/feedbacks
 * Tạo feedback mới
 * 
 * @description
 * API này nhận dữ liệu từ Client và tạo feedback mới trên Blockchain
 * 
 * QUAN TRỌNG - 2 CÁCH TIẾP CẬN:
 * 
 * 1. BACKEND GỬI TRANSACTION (Đang sử dụng):
 *    - Backend giữ private key và gửi transaction thay cho user
 *    - Ưu điểm: 
 *      + User không cần cài ví (MetaMask)
 *      + Dễ sử dụng, UX tốt hơn
 *      + Backend có thể kiểm soát và validate dữ liệu
 *      + Không cần user trả gas fee
 *    - Nhược điểm:
 *      + Kém phi tập trung (centralized)
 *      + Backend phải quản lý private keys (rủi ro bảo mật)
 *      + Backend phải trả gas fee cho mọi transaction
 *      + Không xác thực được người gửi thực sự
 * 
 * 2. FRONTEND GỌI TRỰC TIẾP BLOCKCHAIN:
 *    - User dùng MetaMask để ký và gửi transaction
 *    - Ưu điểm:
 *      + Phi tập trung thực sự (decentralized)
 *      + Bảo mật hơn (user tự quản lý key)
 *      + User tự trả gas fee
 *      + Xác thực được địa chỉ ví người gửi
 *    - Nhược điểm:
 *      + User phải cài MetaMask và có ETH
 *      + UX phức tạp hơn (confirm transaction, đợi mining...)
 *      + Khó validate dữ liệu trước khi gửi
 * 
 * KHUYẾN NGHỊ:
 * - Dùng cách 1 (Backend) cho: Demo, MVP, internal tools
 * - Dùng cách 2 (Frontend) cho: Production DApp, public blockchain apps
 * - Hybrid: Backend validate, Frontend gửi transaction
 * 
 * @body {Object} request body
 * @body.maSinhVien {string} - Mã số sinh viên (bắt buộc)
 * @body.loaiGopY {string} - Loại góp ý (bắt buộc)
 * @body.noiDung {string} - Nội dung góp ý (bắt buộc)
 * @body.linkHinhAnh {string} - Link hình ảnh (tùy chọn)
 */
const createFeedback = async (req, res) => {
  try {
    const { maSinhVien, loaiGopY, noiDung, linkHinhAnh } = req.body;

    // Validate dữ liệu đầu vào
    if (!maSinhVien || !loaiGopY || !noiDung) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu thông tin bắt buộc',
        errors: {
          maSinhVien: !maSinhVien ? 'Mã sinh viên là bắt buộc' : null,
          loaiGopY: !loaiGopY ? 'Loại góp ý là bắt buộc' : null,
          noiDung: !noiDung ? 'Nội dung là bắt buộc' : null
        }
      });
    }

    // Validate độ dài
    if (maSinhVien.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Mã sinh viên không được quá 50 ký tự'
      });
    }

    if (noiDung.length > 5000) {
      return res.status(400).json({
        success: false,
        message: 'Nội dung không được quá 5000 ký tự'
      });
    }

    console.log('📝 Đang tạo feedback mới...');
    console.log('   Mã SV:', maSinhVien);
    console.log('   Loại:', loaiGopY);

    // Lấy contract với quyền ghi (sử dụng test user account)
    // Trong production, nên lấy từ user's wallet signature
    const contract = blockchainUtils.getTestUserContract();

    // Gửi transaction tạo feedback
    const tx = await contract.createFeedback(
      maSinhVien,
      loaiGopY,
      noiDung,
      linkHinhAnh || ''
    );

    console.log('⏳ Transaction đã gửi. Hash:', tx.hash);
    console.log('   Đang chờ confirmation...');

    // Chờ transaction được confirm (mined)
    const receipt = await tx.wait();
    console.log('✅ Transaction đã được confirm tại block:', receipt.blockNumber);

    // Parse event để lấy feedback ID
    let feedbackId = null;
    for (const log of receipt.logs) {
      try {
        const parsed = contract.interface.parseLog(log);
        if (parsed && parsed.name === 'FeedbackCreated') {
          feedbackId = Number(parsed.args.id);
          break;
        }
      } catch (e) {
        // Log không phải từ contract này, bỏ qua
      }
    }

    console.log('🎉 Feedback đã được tạo với ID:', feedbackId);

    res.status(201).json({
      success: true,
      message: 'Tạo feedback thành công',
      data: {
        feedbackId: feedbackId,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      }
    });

  } catch (error) {
    console.error('❌ Lỗi khi tạo feedback:', error);
    
    // Xử lý các loại lỗi cụ thể
    let errorMessage = 'Lỗi khi tạo feedback';
    if (error.message.includes('execution reverted')) {
      errorMessage = 'Smart Contract từ chối transaction. Kiểm tra lại dữ liệu đầu vào.';
    } else if (error.message.includes('insufficient funds')) {
      errorMessage = 'Không đủ ETH để thực hiện transaction';
    }

    res.status(500).json({
      success: false,
      message: errorMessage,
      error: error.message
    });
  }
};

/**
 * PUT /api/feedbacks/:id/status
 * Cập nhật trạng thái feedback (Chỉ Admin)
 * 
 * @description
 * API này cho phép Admin thay đổi trạng thái feedback
 * Smart Contract sẽ kiểm tra quyền Admin
 * 
 * @param {number} id - ID của feedback
 * @body {Object} request body
 * @body.trangThai {number} - Trạng thái mới (0: DangXemXet, 1: DaXuLy, 2: TuChoi)
 */
const updateFeedbackStatus = async (req, res) => {
  try {
    const feedbackId = parseInt(req.params.id);
    const { trangThai } = req.body;

    // Validate ID
    if (isNaN(feedbackId) || feedbackId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'ID không hợp lệ'
      });
    }

    // Validate trạng thái
    if (trangThai === undefined || trangThai === null) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu thông tin trạng thái'
      });
    }

    const statusNum = parseInt(trangThai);
    if (![0, 1, 2].includes(statusNum)) {
      return res.status(400).json({
        success: false,
        message: 'Trạng thái không hợp lệ. Phải là 0 (DangXemXet), 1 (DaXuLy), hoặc 2 (TuChoi)'
      });
    }

    console.log(`📝 Admin đang cập nhật trạng thái feedback #${feedbackId}...`);
    console.log('   Trạng thái mới:', blockchainUtils.getTrangThaiText(statusNum));

    // Lấy Admin contract
    const contract = blockchainUtils.getAdminContract();

    // Gửi transaction cập nhật trạng thái
    const tx = await contract.updateStatus(feedbackId, statusNum);
    
    console.log('⏳ Transaction đã gửi. Hash:', tx.hash);
    
    // Chờ confirmation
    const receipt = await tx.wait();
    
    console.log('✅ Đã cập nhật trạng thái thành công tại block:', receipt.blockNumber);

    res.json({
      success: true,
      message: 'Cập nhật trạng thái thành công',
      data: {
        feedbackId: feedbackId,
        newStatus: statusNum,
        statusText: blockchainUtils.getTrangThaiText(statusNum),
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      }
    });

  } catch (error) {
    console.error('❌ Lỗi khi cập nhật trạng thái:', error);
    
    let errorMessage = 'Lỗi khi cập nhật trạng thái';
    if (error.message.includes('Chi Admin moi co quyen')) {
      errorMessage = 'Chỉ Admin mới có quyền cập nhật trạng thái';
    } else if (error.message.includes('ID feedback khong hop le')) {
      errorMessage = 'Feedback không tồn tại';
    }

    res.status(500).json({
      success: false,
      message: errorMessage,
      error: error.message
    });
  }
};

/**
 * GET /api/feedbacks/status/:status
 * Lấy danh sách feedback theo trạng thái
 * 
 * @param {number} status - Trạng thái (0, 1, 2)
 */
const getFeedbacksByStatus = async (req, res) => {
  try {
    const status = parseInt(req.params.status);

    if (![0, 1, 2].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Trạng thái không hợp lệ'
      });
    }

    console.log(`📋 Đang lấy feedback có trạng thái: ${blockchainUtils.getTrangThaiText(status)}`);
    
    const contract = blockchainUtils.getContract();
    const feedbacks = await contract.getFeedbacksByStatus(status);

    const formattedFeedbacks = feedbacks.map(feedback => ({
      id: Number(feedback.id),
      maSinhVien: feedback.maSinhVien,
      loaiGopY: feedback.loaiGopY,
      noiDung: feedback.noiDung,
      linkHinhAnh: feedback.linkHinhAnh,
      trangThai: Number(feedback.trangThai),
      trangThaiText: blockchainUtils.getTrangThaiText(Number(feedback.trangThai)),
      thoiGianTao: Number(feedback.thoiGianTao),
      nguoiGui: feedback.nguoiGui
    }));

    console.log(`✅ Tìm thấy ${formattedFeedbacks.length} feedback`);

    res.json({
      success: true,
      message: 'Lấy danh sách feedback thành công',
      data: formattedFeedbacks,
      total: formattedFeedbacks.length,
      status: status,
      statusText: blockchainUtils.getTrangThaiText(status)
    });

  } catch (error) {
    console.error('❌ Lỗi khi lấy feedback theo trạng thái:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách feedback',
      error: error.message
    });
  }
};

module.exports = {
  getAllFeedbacks,
  getFeedbackById,
  createFeedback,
  updateFeedbackStatus,
  getFeedbacksByStatus
};
