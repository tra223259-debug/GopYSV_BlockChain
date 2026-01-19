/**
 * Component: AdminDashboard
 * Dashboard quản lý feedback cho Admin - CHỈ ADMIN MỚI TRUY CẬP ĐƯỢC
 */

import { useState, useEffect } from 'react';
import { useWallet } from '../hooks/useWallet';
import { useContract } from '../hooks/useContract';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { account, isConnected, connectWallet } = useWallet();
  const { 
    getAllFeedbacks, 
    updateFeedbackStatus, 
    upvoteFeedback,
    hasVoted,
    checkIsAdmin,
    getTrangThaiText 
  } = useContract();

  // States
  const [feedbacks, setFeedbacks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [votingId, setVotingId] = useState(null);
  const [votedFeedbacks, setVotedFeedbacks] = useState({});
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', '0', '1', '2'
  const [isAdmin, setIsAdmin] = useState(false);

  // Kiểm tra quyền admin từ Smart Contract
  useEffect(() => {
    const checkAdmin = async () => {
      if (isConnected && account) {
        const adminStatus = await checkIsAdmin(account);
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
    };
    checkAdmin();
  }, [isConnected, account]);

  /**
   * Load danh sách feedback
   */
  const loadFeedbacks = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getAllFeedbacks();
      
      if (result.success) {
        // Sắp xếp theo voteCount giảm dần (Hot nhất trước), sau đó theo ID giảm dần
        const sorted = [...result.data].sort((a, b) => {
          // Ưu tiên sắp xếp theo số vote
          if (b.voteCount !== a.voteCount) {
            return b.voteCount - a.voteCount;
          }
          // Nếu số vote bằng nhau, sắp xếp theo ID (mới nhất trước)
          return b.id - a.id;
        });
        setFeedbacks(sorted);
        console.log(`✅ Đã load ${sorted.length} feedback (sắp xếp theo độ Hot)`);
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
    if (isConnected) {
      loadFeedbacks();
    }
  }, [isConnected]);

  /**
   * Kiểm tra trạng thái vote của người dùng cho các feedback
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
   * Xử lý upvote feedback
   */
  const handleVote = async (feedbackId) => {
    if (!isConnected) {
      alert('Vui lòng kết nối ví trước!');
      return;
    }

    // Kiểm tra đã vote chưa
    if (votedFeedbacks[feedbackId]) {
      alert('Bạn đã vote cho feedback này rồi!');
      return;
    }

    const confirmVote = window.confirm(
      `Bạn có muốn vote cho feedback #${feedbackId}?\n\n` +
      `⚠️ Lưu ý: Giao dịch sẽ tốn gas fee và có thể mất 10-30 giây để xác nhận trên blockchain.`
    );

    if (!confirmVote) {
      return;
    }

    setVotingId(feedbackId);

    try {
      console.log(`Đang vote cho feedback #${feedbackId}...`);
      console.log('⏰ Vui lòng đợi, đang xử lý transaction...');
      
      const result = await upvoteFeedback(feedbackId);

      if (result.success) {
        alert(
          `✅ Vote thành công!\n\n` +
          `Transaction Hash: ${result.transactionHash}\n` +
          `Số vote mới: ${result.voteCount || 'N/A'}\n\n` +
          `Xem trên explorer: https://hoodscan.com/tx/${result.transactionHash}`
        );
        
        // Cập nhật trạng thái đã vote
        setVotedFeedbacks(prev => ({
          ...prev,
          [feedbackId]: true
        }));
        
        // Reload danh sách
        await loadFeedbacks();
      } else {
        alert(
          `❌ Lỗi: ${result.error}\n\n` +
          `Chi tiết: ${result.details || 'Không có thông tin chi tiết'}`
        );
      }

    } catch (error) {
      console.error('❌ Lỗi exception khi vote:', error);
      alert(
        `❌ Có lỗi xảy ra!\n\n` +
        `Lỗi: ${error.message}\n\n` +
        `Vui lòng:\n` +
        `1. Kiểm tra kết nối mạng\n` +
        `2. Đảm bảo có đủ ETH để trả gas fee\n` +
        `3. Thử lại sau vài giây`
      );
    } finally {
      setVotingId(null);
    }
  };

  /**
   * Cập nhật trạng thái feedback
   */
  const handleUpdateStatus = async (feedbackId, newStatus) => {
    if (!isAdmin) {
      alert('Chỉ Admin mới có quyền cập nhật trạng thái!');
      return;
    }

    const confirmMsg = `Bạn có chắc muốn đổi trạng thái feedback #${feedbackId} thành "${getTrangThaiText(newStatus)}"?`;
    if (!window.confirm(confirmMsg)) {
      return;
    }

    setUpdatingId(feedbackId);

    try {
      console.log(`Đang cập nhật trạng thái feedback #${feedbackId}...`);
      
      const result = await updateFeedbackStatus(feedbackId, newStatus);

      if (result.success) {
        alert(`✅ Đã cập nhật trạng thái thành công!\nTransaction: ${result.transactionHash}`);
        
        // Reload danh sách
        await loadFeedbacks();
      } else {
        alert(`❌ Lỗi: ${result.error}`);
      }

    } catch (error) {
      console.error('Lỗi khi cập nhật:', error);
      alert(`❌ Có lỗi xảy ra: ${error.message}`);
    } finally {
      setUpdatingId(null);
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
   * Kiểm tra feedback có Hot không (> 5 votes)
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
    <div className="admin-dashboard-container">
      <div className="dashboard-header">
        <h1>🛡️ Admin Dashboard</h1>
        <p className="dashboard-subtitle">Quản lý góp ý sinh viên</p>
      </div>

      {/* Admin info */}
      {isConnected && (
        <div className={`admin-status ${isAdmin ? 'is-admin' : 'not-admin'}`}>
          <div className="status-content">
            {isAdmin ? (
              <>
                <div className="status-icon">✅</div>
                <div className="status-info">
                  <h3>Bạn là Admin</h3>
                  <p>Địa chỉ: <code>{account}</code></p>
                  <small>Bạn có quyền cập nhật trạng thái feedback</small>
                </div>
              </>
            ) : (
              <>
                <div className="status-icon">⚠️</div>
                <div className="status-info">
                  <h3>Bạn không phải Admin</h3>
                  <p>Ví hiện tại: <code>{formatAddress(account)}</code></p>
                  <small>Bạn chỉ có thể xem, không thể cập nhật trạng thái</small>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Yêu cầu kết nối ví */}
      {!isConnected ? (
        <div className="connect-prompt">
          <div className="prompt-content">
            <h2>🔐 Vui lòng kết nối ví</h2>
            <p>Bạn cần kết nối MetaMask để xem dashboard</p>
            <button onClick={connectWallet} className="connect-btn">
              🦊 Kết nối MetaMask
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Toolbar */}
          <div className="dashboard-toolbar">
            <div className="toolbar-left">
              <button onClick={loadFeedbacks} className="refresh-btn" disabled={isLoading}>
                {isLoading ? '🔄 Đang tải...' : '🔄 Làm mới'}
              </button>
              <span className="feedback-count">
                Tổng: <strong>{filteredFeedbacks.length}</strong> feedback
              </span>
            </div>

            {/* Filter */}
            <div className="toolbar-right">
              <label htmlFor="filter">Lọc theo trạng thái:</label>
              <select 
                id="filter" 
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
          </div>

          {/* Error message */}
          {error && (
            <div className="error-banner">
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

          {/* Feedback table */}
          {!isLoading && filteredFeedbacks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>Chưa có feedback nào</h3>
              <p>Danh sách feedback sẽ hiển thị ở đây</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="feedback-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Mã SV</th>
                    <th>Loại góp ý</th>
                    <th>Nội dung</th>
                    <th>Hình ảnh</th>
                    <th>Người gửi</th>
                    <th>Thời gian</th>
                    <th>Trạng thái</th>
                    <th>Vote</th>
                    {isAdmin && <th>Thao tác</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredFeedbacks.map((feedback) => (
                    <tr key={feedback.id} className={isHotFeedback(feedback.voteCount) ? 'hot-feedback-row' : ''}>
                      <td className="id-cell">
                        <div className="id-with-badge">
                          #{feedback.id}
                          {isHotFeedback(feedback.voteCount) && (
                            <span className="hot-badge">🔥 Hot</span>
                          )}
                        </div>
                      </td>
                      <td className="student-id">{feedback.maSinhVien}</td>
                      <td className="type-cell">{feedback.loaiGopY}</td>
                      <td className="content-cell">
                        <div className="content-preview">
                          {feedback.noiDung}
                        </div>
                      </td>
                      <td className="image-cell">
                        {feedback.linkHinhAnh ? (
                          <a 
                            href={feedback.linkHinhAnh} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="image-link"
                          >
                            🖼️ Xem ảnh
                          </a>
                        ) : (
                          <span className="no-image">-</span>
                        )}
                      </td>
                      <td className="address-cell">
                        <code>{formatAddress(feedback.nguoiGui)}</code>
                      </td>
                      <td className="date-cell">
                        {formatDate(feedback.thoiGianTao)}
                      </td>
                      <td className="status-cell">
                        <span className={`status-badge status-${feedback.trangThai}`}>
                          {feedback.trangThai === 0 && '🟡 Đang xem xét'}
                          {feedback.trangThai === 1 && '🟢 Đã xử lý'}
                          {feedback.trangThai === 2 && '🔴 Từ chối'}
                        </span>
                      </td>
                      <td className="vote-cell">
                        <div className="vote-container">
                          <button
                            onClick={() => handleVote(feedback.id)}
                            className={`vote-btn ${votedFeedbacks[feedback.id] ? 'voted' : ''}`}
                            disabled={votingId === feedback.id || votedFeedbacks[feedback.id] || !isConnected}
                            title={votedFeedbacks[feedback.id] ? 'Bạn đã vote' : 'Đồng tình'}
                          >
                            {votingId === feedback.id ? (
                              '⏳'
                            ) : votedFeedbacks[feedback.id] ? (
                              '✓'
                            ) : (
                              '👍'
                            )}
                          </button>
                          <span className="vote-count">{feedback.voteCount || 0}</span>
                        </div>
                      </td>
                      {isAdmin && (
                        <td className="actions-cell">
                          <div className="action-buttons">
                            {/* Nút Duyệt */}
                            {feedback.trangThai !== 1 && (
                              <button
                                onClick={() => handleUpdateStatus(feedback.id, 1)}
                                className="btn-approve"
                                disabled={updatingId === feedback.id}
                                title="Duyệt"
                              >
                                {updatingId === feedback.id ? '⏳' : '✅'}
                              </button>
                            )}
                            
                            {/* Nút Từ chối */}
                            {feedback.trangThai !== 2 && (
                              <button
                                onClick={() => handleUpdateStatus(feedback.id, 2)}
                                className="btn-reject"
                                disabled={updatingId === feedback.id}
                                title="Từ chối"
                              >
                                {updatingId === feedback.id ? '⏳' : '❌'}
                              </button>
                            )}

                            {/* Nút Hoàn tác (về Đang xem xét) */}
                            {feedback.trangThai !== 0 && (
                              <button
                                onClick={() => handleUpdateStatus(feedback.id, 0)}
                                className="btn-reset"
                                disabled={updatingId === feedback.id}
                                title="Hoàn tác về Đang xem xét"
                              >
                                {updatingId === feedback.id ? '⏳' : '↩️'}
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Statistics */}
          {feedbacks.length > 0 && (
            <div className="statistics">
              <div className="stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-content">
                  <h4>Tổng số</h4>
                  <p className="stat-number">{feedbacks.length}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🟡</div>
                <div className="stat-content">
                  <h4>Đang xem xét</h4>
                  <p className="stat-number">
                    {feedbacks.filter(f => f.trangThai === 0).length}
                  </p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🟢</div>
                <div className="stat-content">
                  <h4>Đã xử lý</h4>
                  <p className="stat-number">
                    {feedbacks.filter(f => f.trangThai === 1).length}
                  </p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🔴</div>
                <div className="stat-content">
                  <h4>Từ chối</h4>
                  <p className="stat-number">
                    {feedbacks.filter(f => f.trangThai === 2).length}
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
