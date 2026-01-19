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
      
      // Kiểm tra network
      const network = await provider.getNetwork();
      console.log('🌐 Network hiện tại:', network.chainId.toString());
      
      if (network.chainId !== 560048n) {
        throw new Error(
          `Sai network! Hiện tại: ${network.chainId}\n` +
          `Vui lòng chuyển sang Hoodi Testnet (Chain ID: 560048) trong MetaMask`
        );
      }

      // Kiểm tra số dư
      const balance = await provider.getBalance(account);
      const balanceInEth = ethers.formatEther(balance);
      console.log('💰 Số dư ETH:', balanceInEth);
      
      if (balance === 0n) {
        console.warn('⚠️ Cảnh báo: Số dư = 0, không thể trả gas fee!');
      }
      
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
        nguoiGui: feedback.nguoiGui,
        voteCount: Number(feedback.voteCount || 0)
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
          nguoiGui: feedback.nguoiGui,
          voteCount: Number(feedback.voteCount || 0)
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
   * Upvote một feedback
   * @param {number} id - ID của feedback cần upvote
   */
  const upvoteFeedback = async (id) => {
    try {
      console.log('👍 Đang upvote feedback #' + id);
      
      const contract = await getContractWithSigner();
      console.log('✅ Contract đã được khởi tạo với signer');

      // Estimate gas trước khi gửi transaction
      try {
        const gasEstimate = await contract.upvoteFeedback.estimateGas(id);
        console.log('⛽ Gas estimate:', gasEstimate.toString());
      } catch (gasError) {
        console.error('⚠️ Lỗi estimate gas:', gasError);
        // Kiểm tra lỗi cụ thể từ Smart Contract
        if (gasError.message.includes('Ban da vote cho feedback nay roi')) {
          throw new Error('Ban da vote cho feedback nay roi');
        }
        throw gasError;
      }

      // Gửi transaction với options
      console.log('📤 Đang gửi transaction...');
      console.log('⚠️ Nếu MetaMask popup hiện ra, hãy CONFIRM trong popup!');
      console.log('⚠️ Kiểm tra MetaMask có popup nào bị ẩn phía sau không!');
      
      // Wrap transaction call với timeout để tránh treo mãi
      const txPromise = contract.upvoteFeedback(id, {
        gasLimit: 200000 // Set gas limit cố định để tránh lỗi
      });
      
      console.log('⏰ Đang chờ bạn confirm trong MetaMask (timeout 120 giây)...');
      
      const tx = await Promise.race([
        txPromise,
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout: Bạn chưa confirm transaction trong MetaMask sau 120 giây')), 120000)
        )
      ]);
      
      console.log('✅ Transaction đã được confirm trong MetaMask!');
      console.log('⏳ Transaction đã gửi:', tx.hash);
      console.log('🔗 Xem trên explorer: https://hoodscan.com/tx/' + tx.hash);

      // Đợi transaction được confirm với timeout 90 giây
      console.log('⏰ Đang chờ blockchain confirmation (tối đa 90 giây)...');
      const receipt = await Promise.race([
        tx.wait(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Transaction timeout: Blockchain chưa confirm sau 90 giây')), 90000)
        )
      ]);
      
      console.log('✅ Upvote thành công tại block:', receipt.blockNumber);
      console.log('⛽ Gas used:', receipt.gasUsed.toString());

      // Parse event để lấy số vote mới
      let newVoteCount = null;
      for (const log of receipt.logs) {
        try {
          const parsed = contract.interface.parseLog(log);
          if (parsed && parsed.name === 'FeedbackUpvoted') {
            newVoteCount = Number(parsed.args.voteCount);
            console.log('📊 Số vote mới:', newVoteCount);
            break;
          }
        } catch (e) {
          // Skip logs không parse được
        }
      }

      return {
        success: true,
        transactionHash: receipt.hash,
        voteCount: newVoteCount
      };
    } catch (error) {
      console.error('❌ Lỗi khi upvote:', error);
      console.error('📋 Chi tiết lỗi:', error.message);
      
      let errorMessage = 'Không thể upvote feedback';
      
      // Kiểm tra các lỗi cụ thể
      if (error.message.includes('Ban da vote cho feedback nay roi')) {
        errorMessage = 'Bạn đã vote cho feedback này rồi!';
      } else if (error.message.includes('ID feedback khong hop le')) {
        errorMessage = 'ID feedback không hợp lệ';
      } else if (error.message.includes('Feedback khong ton tai')) {
        errorMessage = 'Feedback không tồn tại';
      } else if (error.message.includes('user rejected') || error.message.includes('User denied')) {
        errorMessage = 'Bạn đã từ chối giao dịch';
      } else if (error.message.includes('timeout')) {
        errorMessage = 'Giao dịch quá lâu, vui lòng thử lại';
      } else if (error.message.includes('insufficient funds')) {
        errorMessage = 'Không đủ ETH để trả gas fee';
      } else if (error.code === 'UNPREDICTABLE_GAS_LIMIT') {
        errorMessage = 'Không thể thực hiện giao dịch. Có thể bạn đã vote rồi hoặc feedback không tồn tại.';
      }

      return {
        success: false,
        error: errorMessage,
        details: error.message
      };
    }
  };

  /**
   * Kiểm tra xem địa chỉ đã vote cho feedback chưa
   * @param {number} feedbackId - ID của feedback
   * @param {string} address - Địa chỉ ví cần kiểm tra
   */
  const hasVoted = async (feedbackId, address) => {
    try {
      if (!getContractWithProvider) {
        return false;
      }

      const voted = await getContractWithProvider.hasVoted(feedbackId, address);
      return voted;
    } catch (error) {
      console.error('Lỗi khi kiểm tra trạng thái vote:', error);
      return false;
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
   * Kiểm tra địa chỉ có phải admin không (từ Smart Contract)
   */
  const checkIsAdmin = async (address) => {
    try {
      const contract = getContractWithProvider;
      if (!contract) {
        return false;
      }
      const isAdmin = await contract.isAdmin(address);
      return isAdmin;
    } catch (error) {
      console.error('Lỗi khi kiểm tra admin:', error);
      return false;
    }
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
    upvoteFeedback,
    hasVoted,
    checkIsAdmin,
    getContractInfo,
    getTrangThaiText,
    
    // Raw contract instances
    getContractWithProvider,
    getContractWithSigner
  };
};
