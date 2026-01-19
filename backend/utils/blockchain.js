/**
 * Module kết nối và tương tác với Smart Contract
 * Sử dụng thư viện ethers.js
 */

const { ethers } = require('ethers');
const blockchainConfig = require('../config/blockchain.config');

/**
 * Tạo kết nối đến Blockchain Provider
 * Provider là cầu nối để đọc dữ liệu từ blockchain
 */
function getProvider() {
  try {
    const provider = new ethers.JsonRpcProvider(blockchainConfig.blockchainUrl);
    console.log('✅ Đã kết nối thành công đến Blockchain:', blockchainConfig.blockchainUrl);
    return provider;
  } catch (error) {
    console.error('❌ Lỗi khi kết nối đến Blockchain:', error.message);
    throw error;
  }
}

/**
 * Lấy Contract instance để đọc dữ liệu (chỉ đọc, không ghi)
 * Dùng khi muốn gọi các hàm view/pure (không tốn gas)
 */
function getContract() {
  try {
    const provider = getProvider();
    const contract = new ethers.Contract(
      blockchainConfig.contractAddress,
      blockchainConfig.contractABI,
      provider
    );
    console.log('✅ Đã kết nối đến Smart Contract:', blockchainConfig.contractAddress);
    return contract;
  } catch (error) {
    console.error('❌ Lỗi khi kết nối đến Smart Contract:', error.message);
    throw error;
  }
}

/**
 * Lấy Contract instance với quyền ghi (có thể thực hiện transaction)
 * Cần private key của ví để ký giao dịch
 * @param {string} privateKey - Private key của ví
 */
function getContractWithSigner(privateKey) {
  try {
    const provider = getProvider();
    const wallet = new ethers.Wallet(privateKey, provider);
    const contract = new ethers.Contract(
      blockchainConfig.contractAddress,
      blockchainConfig.contractABI,
      wallet
    );
    console.log('✅ Đã kết nối Contract với Signer:', wallet.address);
    return contract;
  } catch (error) {
    console.error('❌ Lỗi khi kết nối Contract với Signer:', error.message);
    throw error;
  }
}

/**
 * Lấy Admin Contract (Admin có quyền cập nhật trạng thái feedback)
 */
function getAdminContract() {
  if (!blockchainConfig.admin.privateKey) {
    throw new Error('Không tìm thấy ADMIN_PRIVATE_KEY trong file .env');
  }
  return getContractWithSigner(blockchainConfig.admin.privateKey);
}

/**
 * Lấy Test User Contract (để test tạo feedback)
 */
function getTestUserContract() {
  if (!blockchainConfig.testUser.privateKey) {
    throw new Error('Không tìm thấy TEST_USER_PRIVATE_KEY trong file .env');
  }
  return getContractWithSigner(blockchainConfig.testUser.privateKey);
}

/**
 * Kiểm tra kết nối đến Smart Contract
 * @returns {Promise<Object>} Thông tin contract và kết nối
 */
async function checkConnection() {
  try {
    const contract = getContract();
    const provider = getProvider();
    
    // Lấy thông tin từ contract
    const admin = await contract.admin();
    const feedbackCounter = await contract.feedbackCounter();
    const totalFeedbacks = await contract.getTotalFeedbacks();
    
    // Lấy thông tin network
    const network = await provider.getNetwork();
    
    return {
      success: true,
      message: 'Kết nối thành công đến Smart Contract',
      data: {
        contractAddress: blockchainConfig.contractAddress,
        network: {
          name: network.name,
          chainId: Number(network.chainId)
        },
        admin: admin,
        feedbackCounter: Number(feedbackCounter),
        totalFeedbacks: Number(totalFeedbacks)
      }
    };
  } catch (error) {
    console.error('❌ Lỗi kiểm tra kết nối:', error.message);
    return {
      success: false,
      message: 'Không thể kết nối đến Smart Contract',
      error: error.message
    };
  }
}

/**
 * Lấy tất cả feedback từ Smart Contract
 * @returns {Promise<Array>} Danh sách feedback
 */
async function getAllFeedbacks() {
  try {
    const contract = getContract();
    const feedbacks = await contract.getAllFeedbacks();
    
    // Chuyển đổi dữ liệu BigInt sang định dạng JSON-friendly
    const formattedFeedbacks = feedbacks.map(feedback => ({
      id: Number(feedback.id),
      maSinhVien: feedback.maSinhVien,
      loaiGopY: feedback.loaiGopY,
      noiDung: feedback.noiDung,
      linkHinhAnh: feedback.linkHinhAnh,
      trangThai: Number(feedback.trangThai),
      trangThaiText: getTrangThaiText(Number(feedback.trangThai)),
      thoiGianTao: Number(feedback.thoiGianTao),
      nguoiGui: feedback.nguoiGui
    }));
    
    return {
      success: true,
      data: formattedFeedbacks,
      total: formattedFeedbacks.length
    };
  } catch (error) {
    console.error('❌ Lỗi khi lấy danh sách feedback:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Chuyển đổi mã trạng thái sang text
 * @param {number} status - Mã trạng thái (0, 1, 2)
 */
function getTrangThaiText(status) {
  const statusMap = {
    0: 'DangXemXet',
    1: 'DaXuLy',
    2: 'TuChoi'
  };
  return statusMap[status] || 'Unknown';
}

/**
 * Lấy feedback theo ID
 * @param {number} feedbackId - ID của feedback
 */
async function getFeedbackById(feedbackId) {
  try {
    const contract = getContract();
    const feedback = await contract.getFeedbackById(feedbackId);
    
    return {
      success: true,
      data: {
        id: Number(feedback.id),
        maSinhVien: feedback.maSinhVien,
        loaiGopY: feedback.loaiGopY,
        noiDung: feedback.noiDung,
        linkHinhAnh: feedback.linkHinhAnh,
        trangThai: Number(feedback.trangThai),
        trangThaiText: getTrangThaiText(Number(feedback.trangThai)),
        thoiGianTao: Number(feedback.thoiGianTao),
        nguoiGui: feedback.nguoiGui
      }
    };
  } catch (error) {
    console.error('❌ Lỗi khi lấy feedback:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = {
  getProvider,
  getContract,
  getContractWithSigner,
  getAdminContract,
  getTestUserContract,
  checkConnection,
  getAllFeedbacks,
  getFeedbackById,
  getTrangThaiText
};
