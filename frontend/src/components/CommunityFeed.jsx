/**
 * Component: CommunityFeed
 * Trang chủ hiển thị danh sách feedback dạng card cho cộng đồng
 */

import { useState, useEffect } from 'react';
import { useWallet } from '../hooks/useWallet';
import { useContract } from '../hooks/useContract';
import './CommunityFeed.css';

const CommunityFeed = () => {
  const { account, isConnected } = useWallet();
  const { 
    getAllFeedbacks, 
    upvoteFeedback,
    hasVoted,
    getTrangThaiText 
  } = useContract();

  const [feedbacks, setFeedbacks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [votingId, setVotingId] = useState(null);
  const [votedFeedbacks, setVotedFeedbacks] = useState({});
  const [filterStatus, setFilterStatus] = useState('all');

  /**
   * Load danh sách feedback
   */
  const loadFeedbacks = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getAllFeedbacks();
      
      if (result.success) {
        // Sắp xếp theo voteCount giảm dần (Hot nhất trước), sau đó theo ID
        const sorted = [...result.data].sort((a, b) => {
          if (b.voteCount !== a.voteCount) {
            return b.voteCount - a.voteCount;
          }
          return b.id - a.id;
        });
        setFeedbacks(sorted);
      } else {
        setError(result.error || 'Không thể tải danh sách feedback');
      }
    } catch (error) {
      console.error('Lỗi khi load feedback:', error);
      setError('Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Load feedbacks khi component mount
   */
  useEffect(() => {
    loadFeedbacks();
  }, []);

  /**
   * Kiểm tra trạng thái vote của người dùng
   */
  useEffect(() => {
    const checkVotedStatus = async () => {
      if (!isConnected || !account || feedbacks.length === 0) {
        return;
      }

      try {
        const votedStatus = {};
        for (const feedback of feedbacks) {
          const voted = await hasVoted(feedback.id, account);
          votedStatus[feedback.id] = voted;
        }
        setVotedFeedbacks(votedStatus);
      } catch (error) {
        console.error('Lỗi khi kiểm tra trạng thái vote:', error);
      }
    };

    checkVotedStatus();
  }, [feedbacks, account, isConnected]);

  /**
   * Xử lý upvote
   */
  const handleVote = async (feedbackId) => {
    if (!isConnected) {
      alert('⚠️ Vui lòng kết nối ví MetaMask để vote!');
      return;
    }

    if (votedFeedbacks[feedbackId]) {
      alert('Bạn đã vote cho feedback này rồi!');
      return;
    }

    setVotingId(feedbackId);

    try {
      const result = await upvoteFeedback(feedbackId);

      if (result.success) {
        alert('✅ Vote thành công!');
        setVotedFeedbacks(prev => ({
          ...prev,
          [feedbackId]: true
        }));
        await loadFeedbacks();
      } else {
        alert(`❌ ${result.error}`);
      }
    } catch (error) {
      console.error('Lỗi khi vote:', error);
      alert(`❌ Lỗi: ${error.message}`);
    } finally {
      setVotingId(null);
    }
  };

  /**
   * Format timestamp
   */
  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  /**
   * Format địa chỉ
   */
  const formatAddress = (address) => {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  /**
   * Kiểm tra feedback có Hot không
   */
  const isHotFeedback = (voteCount) => {
    return voteCount > 5;
  };

  /**
   * Lọc feedback theo trạng thái
   */
  const filteredFeedbacks = filterStatus === 'all' 
    ? feedbacks 
    : feedbacks.filter(f => f.trangThai === parseInt(filterStatus));

  return (
    <div className="community-feed">
      {/* Header */}
      <div className="feed-header">
        <div className="header-content">
          <h1 className="feed-title">🏠 Cộng Đồng Góp Ý</h1>
          <p className="feed-subtitle">Xem và bình chọn các góp ý từ sinh viên</p>
        </div>

        {/* Toolbar */}
        <div className="feed-toolbar">
          <button 
            onClick={loadFeedbacks} 
            className="refresh-btn"
            disabled={isLoading}
          >
            {isLoading ? '🔄 Đang tải...' : '🔄 Làm mới'}
          </button>

          <div className="filter-group">
            <label>Lọc: </label>
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="all">Tất cả</option>
              <option value="0">🟡 Đang xem xét</option>
              <option value="1">🟢 Đã xử lý</option>
              <option value="2">🔴 Từ chối</option>
            </select>
          </div>

          <div className="feedback-count">
            <strong>{filteredFeedbacks.length}</strong> feedback
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Đang tải dữ liệu từ Blockchain...</p>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && filteredFeedbacks.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>Chưa có feedback nào</h3>
          <p>Hãy là người đầu tiên gửi góp ý!</p>
        </div>
      )}

      {/* Feedback Cards */}
      {!isLoading && filteredFeedbacks.length > 0 && (
        <div className="feedback-grid">
          {filteredFeedbacks.map((feedback) => (
            <div 
              key={feedback.id} 
              className={`feedback-card ${isHotFeedback(feedback.voteCount) ? 'hot-card' : ''}`}
            >
              {/* Card Header */}
              <div className="card-header">
                <div className="card-id">
                  <span className="id-badge">#{feedback.id}</span>
                  {isHotFeedback(feedback.voteCount) && (
                    <span className="hot-badge">🔥 Hot</span>
                  )}
                </div>
                <span className={`status-badge status-${feedback.trangThai}`}>
                  {feedback.trangThai === 0 && '🟡 Đang xem xét'}
                  {feedback.trangThai === 1 && '🟢 Đã xử lý'}
                  {feedback.trangThai === 2 && '🔴 Từ chối'}
                </span>
              </div>

              {/* Card Body */}
              <div className="card-body">
                <div className="feedback-meta">
                  <span className="student-id">👤 {feedback.maSinhVien}</span>
                  <span className="category">📂 {feedback.loaiGopY}</span>
                </div>

                <div className="feedback-content">
                  {feedback.noiDung}
                </div>

                {feedback.linkHinhAnh && (
                  <a 
                    href={feedback.linkHinhAnh} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="image-link"
                  >
                    🖼️ Xem hình ảnh
                  </a>
                )}

                <div className="feedback-footer">
                  <span className="sender">
                    📍 {formatAddress(feedback.nguoiGui)}
                  </span>
                  <span className="time">
                    🕒 {formatDate(feedback.thoiGianTao)}
                  </span>
                </div>
              </div>

              {/* Vote Section */}
              <div className="card-actions">
                <button
                  onClick={() => handleVote(feedback.id)}
                  className={`vote-button ${votedFeedbacks[feedback.id] ? 'voted' : ''}`}
                  disabled={votingId === feedback.id || votedFeedbacks[feedback.id] || !isConnected}
                  title={votedFeedbacks[feedback.id] ? 'Bạn đã vote' : isConnected ? 'Vote cho góp ý này' : 'Kết nối ví để vote'}
                >
                  <span className="vote-icon">
                    {votingId === feedback.id ? '⏳' : votedFeedbacks[feedback.id] ? '✓' : '👍'}
                  </span>
                  <span className="vote-text">
                    {votedFeedbacks[feedback.id] ? 'Đã vote' : 'Đồng tình'}
                  </span>
                  <span className="vote-count">{feedback.voteCount || 0}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CommunityFeed;
