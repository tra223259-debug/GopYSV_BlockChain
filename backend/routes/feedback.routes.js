/**
 * Feedback Routes
 * Định nghĩa các route cho feedback APIs
 */

const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');

/**
 * @route   GET /api/feedbacks
 * @desc    Lấy tất cả feedback từ Smart Contract
 * @access  Public
 */
router.get('/', feedbackController.getAllFeedbacks);

/**
 * @route   GET /api/feedbacks/status/:status
 * @desc    Lấy feedback theo trạng thái
 * @param   {number} status - 0: DangXemXet, 1: DaXuLy, 2: TuChoi
 * @access  Public
 */
router.get('/status/:status', feedbackController.getFeedbacksByStatus);

/**
 * @route   GET /api/feedbacks/:id
 * @desc    Lấy feedback theo ID
 * @param   {number} id - ID của feedback
 * @access  Public
 */
router.get('/:id', feedbackController.getFeedbackById);

/**
 * @route   POST /api/feedbacks
 * @desc    Tạo feedback mới
 * @body    {string} maSinhVien - Mã sinh viên
 * @body    {string} loaiGopY - Loại góp ý
 * @body    {string} noiDung - Nội dung góp ý
 * @body    {string} linkHinhAnh - Link hình ảnh (optional)
 * @access  Public
 */
router.post('/', feedbackController.createFeedback);

/**
 * @route   PUT /api/feedbacks/:id/status
 * @desc    Cập nhật trạng thái feedback (Admin only)
 * @param   {number} id - ID của feedback
 * @body    {number} trangThai - Trạng thái mới (0, 1, 2)
 * @access  Admin
 */
router.put('/:id/status', feedbackController.updateFeedbackStatus);

module.exports = router;
