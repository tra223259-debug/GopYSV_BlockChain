/**
 * Custom Hook: useContract
 * Quản lý kết nối và tương tác với Smart Contract
 */

import { useMemo } from 'react';
import { ethers } from 'ethers';
import { useWallet } from './useWallet';
import contractConfig from '../utils/contractConfig.json';

export const useContract = () => {
  const { account, isConnected } = useWallet();

  /**
   * Lấy Contract instance với Provider (chỉ đọc)
   * Dùng để gọi các hàm view/pure
   */
  const getContractWithProvider = useMemo(() => {
    if (typeof window.ethereum === 'undefined') {
      console.error('MetaMask chưa được cài đặt');
      return null;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(
        contractConfig.contractAddress,
        contractConfig.contractABI,
        provider
      );
      return contract;
    } catch (error) {
      console.error('Lỗi khi tạo contract instance:', error);
      return null;
    }
  }, []);

  /**
   * Lấy Contract instance với Signer (có thể ghi)
   * Dùng để gọi các hàm cần gửi transaction
   */
  const getContractWithSigner = async () => {
    if (!isConnected || !account) {
      throw new Error('Vui lòng kết nối ví trước');
    }

    if (typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask chưa được cài đặt');
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(
        contractConfig.contractAddress,
        contractConfig.contractABI,
        signer
      );
      return contract;
    } catch (error) {
      console.error('Lỗi khi tạo contract với signer:', error);
      throw error;
    }
  };

  /**
   * Tạo feedback mới
   * @param {string} maSinhVien - Mã sinh viên
   * @param {string} loaiGopY - Loại góp ý
   * @param {string} noiDung - Nội dung góp ý
   * @param {string} linkHinhAnh - Link hình ảnh (tùy chọn)
   */
  const createFeedback = async (maSinhVien, loaiGopY, noiDung, linkHinhAnh = '') => {
    try {
      console.log('📝 Đang tạo feedback...');
      
      const contract = await getContractWithSigner();

      // Gửi transaction
      const tx = await contract.createFeedback(
        maSinhVien,
        loaiGopY,
        noiDung,
        linkHinhAnh
      );

      console.log('⏳ Transaction đã gửi:', tx.hash);

      // Đợi transaction được confirm (mined)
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
          // Bỏ qua log không phải từ contract này
        }
      }

      return {
        success: true,
        feedbackId,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };

    } catch (error) {
      console.error('❌ Lỗi khi tạo feedback:', error);

      let errorMessage = 'Không thể tạo feedback';

      if (error.code === 4001) {
        errorMessage = 'Bạn đã từ chối giao dịch';
      } else if (error.code === 'ACTION_REJECTED') {
        errorMessage = 'Bạn đã từ chối giao dịch trong MetaMask';
      } else if (error.message.includes('insufficient funds')) {
        errorMessage = 'Không đủ ETH để thực hiện giao dịch';
      } else if (error.message.includes('execution reverted')) {
        // Parse revert reason nếu có
        const match = error.message.match(/reason="([^"]+)"/);
        if (match) {
          errorMessage = `Smart Contract từ chối: ${match[1]}`;
        } else {
          errorMessage = 'Smart Contract từ chối giao dịch';
        }
      }

      return {
        success: false,
        error: errorMessage,
        details: error.message
      };
    }
  };

  /**
   * Lấy tất cả feedback
   */
  const getAllFeedbacks = async () => {
    try {
      const contract = getContractWithProvider;
      if (!contract) {
        throw new Error('Contract chưa được khởi tạo');
      }

      const feedbacks = await contract.getAllFeedbacks();

      // Format dữ liệu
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
        data: formattedFeedbacks
      };
    } catch (error) {
      console.error('Lỗi khi lấy danh sách feedback:', error);
      return {
        success: false,
        error: error.message
      };
    }
  };

  /**
   * Lấy feedback theo ID
   */
  const getFeedbackById = async (id) => {
    try {
      const contract = getContractWithProvider;
      if (!contract) {
        throw new Error('Contract chưa được khởi tạo');
      }

      const feedback = await contract.getFeedbackById(id);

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
      console.error('Lỗi khi lấy feedback:', error);
      return {
        success: false,
        error: error.message
      };
    }
  };

  /**
   * Cập nhật trạng thái feedback (Admin only)
   */
  const updateFeedbackStatus = async (id, newStatus) => {
    try {
      const contract = await getContractWithSigner();

      const tx = await contract.updateStatus(id, newStatus);
      console.log('⏳ Đang cập nhật trạng thái...');

      const receipt = await tx.wait();
      console.log('✅ Đã cập nhật trạng thái');

      return {
        success: true,
        transactionHash: receipt.hash
      };
    } catch (error) {
      console.error('Lỗi khi cập nhật trạng thái:', error);
      
      let errorMessage = 'Không thể cập nhật trạng thái';
      if (error.message.includes('Chi Admin moi co quyen')) {
        errorMessage = 'Chỉ Admin mới có quyền cập nhật trạng thái';
      }

      return {
        success: false,
        error: errorMessage
      };
    }
  };

  /**
   * Chuyển đổi mã trạng thái sang text
   */
  const getTrangThaiText = (status) => {
    const statusMap = {
      0: 'Đang xem xét',
      1: 'Đã xử lý',
      2: 'Từ chối'
    };
    return statusMap[status] || 'Không xác định';
  };

  /**
   * Lấy thông tin contract
   */
  const getContractInfo = () => {
    return {
      address: contractConfig.contractAddress,
      isConnected: isConnected
    };
  };

  return {
    // Contract info
    contractAddress: contractConfig.contractAddress,
    
    // Functions
    createFeedback,
    getAllFeedbacks,
    getFeedbackById,
    updateFeedbackStatus,
    getContractInfo,
    getTrangThaiText,
    
    // Raw contract instances
    getContractWithProvider,
    getContractWithSigner
  };
};
