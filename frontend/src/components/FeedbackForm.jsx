/**
 * Component: FeedbackForm
 * Form gửi góp ý cho sinh viên
 * Gọi trực tiếp Smart Contract từ frontend
 */

import { useState } from 'react';
import { useWallet } from '../hooks/useWallet';
import { useContract } from '../hooks/useContract';
import './FeedbackForm.css';

const FeedbackForm = () => {
  const { account, isConnected, connectWallet } = useWallet();
  const { createFeedback, contractAddress } = useContract();

  // Form states
  const [formData, setFormData] = useState({
    maSinhVien: '',
    loaiGopY: '',
    noiDung: '',
    linkHinhAnh: ''
  });

  // UI states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [txStatus, setTxStatus] = useState(''); // '', 'sending', 'waiting', 'success', 'error'
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState({});

  // Danh sách các loại góp ý
  const loaiGopYOptions = [
    'Học tập',
    'Cơ sở vật chất',
    'Giảng viên',
    'Thư viện',
    'Ký túc xá',
    'Hoạt động ngoại khóa',
    'Dịch vụ sinh viên',
    'Khác'
  ];

  /**
   * Handle input change
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error cho field đang nhập
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  /**
   * Validate form
   */
  const validateForm = () => {
    const newErrors = {};

    if (!formData.maSinhVien.trim()) {
      newErrors.maSinhVien = 'Vui lòng nhập mã sinh viên';
    } else if (formData.maSinhVien.length > 50) {
      newErrors.maSinhVien = 'Mã sinh viên không được quá 50 ký tự';
    }

    if (!formData.loaiGopY) {
      newErrors.loaiGopY = 'Vui lòng chọn loại góp ý';
    }

    if (!formData.noiDung.trim()) {
      newErrors.noiDung = 'Vui lòng nhập nội dung góp ý';
    } else if (formData.noiDung.length < 10) {
      newErrors.noiDung = 'Nội dung phải có ít nhất 10 ký tự';
    } else if (formData.noiDung.length > 5000) {
      newErrors.noiDung = 'Nội dung không được quá 5000 ký tự';
    }

    // Validate URL nếu có
    if (formData.linkHinhAnh && formData.linkHinhAnh.trim()) {
      try {
        new URL(formData.linkHinhAnh);
      } catch {
        newErrors.linkHinhAnh = 'Link hình ảnh không hợp lệ';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handle form submit
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Kiểm tra kết nối ví
    if (!isConnected) {
      alert('Vui lòng kết nối ví MetaMask trước!');
      return;
    }

    // Validate form
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setTxStatus('sending');
    setResult(null);

    try {
      console.log('📝 Bắt đầu gửi feedback...');

      // Gọi Smart Contract
      const response = await createFeedback(
        formData.maSinhVien,
        formData.loaiGopY,
        formData.noiDung,
        formData.linkHinhAnh || ''
      );

      if (response.success) {
        setTxStatus('success');
        setResult({
          type: 'success',
          message: 'Gửi góp ý thành công!',
          feedbackId: response.feedbackId,
          txHash: response.transactionHash,
          blockNumber: response.blockNumber
        });

        // Reset form
        setFormData({
          maSinhVien: '',
          loaiGopY: '',
          noiDung: '',
          linkHinhAnh: ''
        });

        console.log('✅ Feedback đã được tạo với ID:', response.feedbackId);

      } else {
        setTxStatus('error');
        setResult({
          type: 'error',
          message: response.error || 'Có lỗi xảy ra',
          details: response.details
        });
      }

    } catch (error) {
      console.error('Lỗi:', error);
      setTxStatus('error');
      setResult({
        type: 'error',
        message: 'Có lỗi xảy ra khi gửi góp ý',
        details: error.message
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Reset result message
   */
  const closeResult = () => {
    setResult(null);
    setTxStatus('');
  };

  return (
    <div className="feedback-form-container">
      <div className="feedback-form-card">
        <h2>📝 Gửi góp ý</h2>
        <p className="form-description">
          Góp ý của bạn sẽ được ghi lại trên Blockchain và không thể thay đổi sau khi gửi.
        </p>

        {/* Contract info */}
        <div className="contract-info">
          <small>
            📍 Smart Contract: <code>{contractAddress?.substring(0, 10)}...{contractAddress?.substring(contractAddress.length - 8)}</code>
          </small>
        </div>

        {/* Yêu cầu kết nối ví */}
        {!isConnected ? (
          <div className="connect-wallet-prompt">
            <p>⚠️ Bạn cần kết nối ví MetaMask để gửi góp ý</p>
            <button onClick={connectWallet} className="connect-btn">
              🦊 Kết nối MetaMask
            </button>
          </div>
        ) : (
          <>
            {/* Hiển thị địa chỉ ví đã kết nối */}
            <div className="wallet-info-small">
              <span>✅ Đã kết nối: </span>
              <code>{account?.substring(0, 6)}...{account?.substring(account.length - 4)}</code>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="feedback-form">
              {/* Mã sinh viên */}
              <div className="form-group">
                <label htmlFor="maSinhVien">
                  Mã sinh viên <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="maSinhVien"
                  name="maSinhVien"
                  value={formData.maSinhVien}
                  onChange={handleChange}
                  placeholder="VD: SV2024001"
                  disabled={isSubmitting}
                  className={errors.maSinhVien ? 'error' : ''}
                />
                {errors.maSinhVien && (
                  <span className="error-message">{errors.maSinhVien}</span>
                )}
              </div>

              {/* Loại góp ý */}
              <div className="form-group">
                <label htmlFor="loaiGopY">
                  Loại góp ý <span className="required">*</span>
                </label>
                <select
                  id="loaiGopY"
                  name="loaiGopY"
                  value={formData.loaiGopY}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className={errors.loaiGopY ? 'error' : ''}
                >
                  <option value="">-- Chọn loại góp ý --</option>
                  {loaiGopYOptions.map(option => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.loaiGopY && (
                  <span className="error-message">{errors.loaiGopY}</span>
                )}
              </div>

              {/* Nội dung */}
              <div className="form-group">
                <label htmlFor="noiDung">
                  Nội dung góp ý <span className="required">*</span>
                </label>
                <textarea
                  id="noiDung"
                  name="noiDung"
                  value={formData.noiDung}
                  onChange={handleChange}
                  placeholder="Nhập chi tiết nội dung góp ý của bạn..."
                  rows="6"
                  disabled={isSubmitting}
                  className={errors.noiDung ? 'error' : ''}
                />
                <div className="char-count">
                  {formData.noiDung.length} / 5000 ký tự
                </div>
                {errors.noiDung && (
                  <span className="error-message">{errors.noiDung}</span>
                )}
              </div>

              {/* Link hình ảnh */}
              <div className="form-group">
                <label htmlFor="linkHinhAnh">
                  Link hình ảnh (tùy chọn)
                </label>
                <input
                  type="url"
                  id="linkHinhAnh"
                  name="linkHinhAnh"
                  value={formData.linkHinhAnh}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  disabled={isSubmitting}
                  className={errors.linkHinhAnh ? 'error' : ''}
                />
                {errors.linkHinhAnh && (
                  <span className="error-message">{errors.linkHinhAnh}</span>
                )}
                <small className="help-text">
                  💡 Bạn có thể upload ảnh lên Imgur, ImgBB hoặc dịch vụ khác rồi dán link vào đây
                </small>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    {txStatus === 'sending' && '🔄 Đang gửi transaction...'}
                    {txStatus === 'waiting' && '⏳ Đang chờ xác nhận...'}
                  </>
                ) : (
                  '🚀 Gửi góp ý'
                )}
              </button>
            </form>
          </>
        )}

        {/* Transaction status */}
        {txStatus === 'sending' && (
          <div className="tx-status sending">
            <div className="spinner"></div>
            <p>📤 Đang gửi transaction lên Blockchain...</p>
            <small>Vui lòng xác nhận trong MetaMask</small>
          </div>
        )}

        {txStatus === 'waiting' && (
          <div className="tx-status waiting">
            <div className="spinner"></div>
            <p>⏳ Đang chờ Blockchain xác nhận...</p>
            <small>Transaction đã được gửi, đang chờ mining...</small>
          </div>
        )}

        {/* Result message */}
        {result && (
          <div className={`result-message ${result.type}`}>
            <button className="close-btn" onClick={closeResult}>×</button>
            <h3>
              {result.type === 'success' ? '✅ Thành công!' : '❌ Lỗi!'}
            </h3>
            <p>{result.message}</p>
            {result.feedbackId && (
              <div className="result-details">
                <p><strong>Feedback ID:</strong> #{result.feedbackId}</p>
                <p>
                  <strong>Transaction:</strong>{' '}
                  <code className="tx-hash">
                    {result.txHash?.substring(0, 10)}...{result.txHash?.substring(result.txHash.length - 8)}
                  </code>
                </p>
                <p><strong>Block:</strong> #{result.blockNumber}</p>
              </div>
            )}
            {result.details && (
              <details className="error-details">
                <summary>Chi tiết lỗi</summary>
                <pre>{result.details}</pre>
              </details>
            )}
          </div>
        )}

        {/* Lưu ý */}
        <div className="notice">
          <h4>📌 Lưu ý:</h4>
          <ul>
            <li>Góp ý sẽ được lưu trên Blockchain và <strong>không thể xóa hoặc sửa</strong></li>
            <li>Bạn cần có ETH trong ví để trả phí gas (trên Hardhat Local không mất phí thực tế)</li>
            <li>Transaction có thể mất vài giây để được xác nhận</li>
            <li>Địa chỉ ví của bạn sẽ được ghi lại cùng góp ý</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FeedbackForm;
