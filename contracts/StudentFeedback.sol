// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title StudentFeedback
 * @dev Smart Contract quản lý hệ thống góp ý của sinh viên
 */
contract StudentFeedback {
    
    // Địa chỉ ví của Admin (người quản trị hệ thống)
    address public admin;
    
    // Biến đếm để tạo ID tự động tăng cho mỗi feedback
    uint256 public feedbackCounter;
    
    /**
     * @dev Enum định nghĩa các trạng thái của feedback
     * DangXemXet: Feedback mới được tạo, đang chờ xem xét
     * DaXuLy: Feedback đã được xử lý xong
     * TuChoi: Feedback bị từ chối
     */
    enum TrangThai {
        DangXemXet,
        DaXuLy,
        TuChoi
    }
    
    /**
     * @dev Struct định nghĩa cấu trúc dữ liệu của một feedback
     * @param id - ID duy nhất của feedback
     * @param maSinhVien - Mã số sinh viên của người gửi góp ý
     * @param loaiGopY - Loại góp ý (ví dụ: "Học tập", "Cơ sở vật chất", "Giảng viên", v.v.)
     * @param noiDung - Nội dung chi tiết của góp ý
     * @param linkHinhAnh - Đường dẫn URL đến hình ảnh minh họa (nếu có)
     * @param trangThai - Trạng thái hiện tại của feedback
     * @param thoiGianTao - Thời gian tạo feedback (timestamp)
     * @param nguoiGui - Địa chỉ ví của người gửi feedback
     */
    struct Feedback {
        uint256 id;
        string maSinhVien;
        string loaiGopY;
        string noiDung;
        string linkHinhAnh;
        TrangThai trangThai;
        uint256 thoiGianTao;
        address nguoiGui;
    }
    
    // Mảng lưu trữ tất cả các feedback trong hệ thống
    Feedback[] public allFeedbacks;
    
    // Mapping để tìm kiếm nhanh feedback theo ID
    mapping(uint256 => uint256) public feedbackIdToIndex;
    
    /**
     * @dev Event được phát ra khi có feedback mới được tạo
     */
    event FeedbackCreated(
        uint256 indexed id,
        string maSinhVien,
        string loaiGopY,
        address indexed nguoiGui,
        uint256 thoiGianTao
    );
    
    /**
     * @dev Event được phát ra khi trạng thái feedback được cập nhật
     */
    event FeedbackStatusUpdated(
        uint256 indexed id,
        TrangThai trangThaiMoi,
        address indexed nguoiCapNhat
    );
    
    /**
     * @dev Modifier để kiểm tra chỉ Admin mới có quyền thực hiện
     */
    modifier onlyAdmin() {
        require(msg.sender == admin, "Chi Admin moi co quyen thuc hien chuc nang nay!");
        _;
    }
    
    /**
     * @dev Constructor - Hàm khởi tạo contract
     * Người deploy contract sẽ trở thành Admin
     */
    constructor() {
        admin = msg.sender;
        feedbackCounter = 0;
    }
    
    /**
     * @dev Hàm cho phép sinh viên tạo góp ý mới
     * @param _maSinhVien - Mã số sinh viên
     * @param _loaiGopY - Loại góp ý (Học tập, Cơ sở vật chất, Giảng viên, v.v.)
     * @param _noiDung - Nội dung chi tiết của góp ý
     * @param _linkHinhAnh - Link đến hình ảnh minh họa (có thể để trống)
     * @return id - ID của feedback vừa được tạo
     */
    function createFeedback(
        string memory _maSinhVien,
        string memory _loaiGopY,
        string memory _noiDung,
        string memory _linkHinhAnh
    ) public returns (uint256) {
        // Kiểm tra dữ liệu đầu vào không được rỗng
        require(bytes(_maSinhVien).length > 0, "Ma sinh vien khong duoc de trong!");
        require(bytes(_loaiGopY).length > 0, "Loai gop y khong duoc de trong!");
        require(bytes(_noiDung).length > 0, "Noi dung khong duoc de trong!");
        
        // Tăng biến đếm để tạo ID mới
        feedbackCounter++;
        
        // Tạo feedback mới với trạng thái mặc định là DangXemXet
        Feedback memory newFeedback = Feedback({
            id: feedbackCounter,
            maSinhVien: _maSinhVien,
            loaiGopY: _loaiGopY,
            noiDung: _noiDung,
            linkHinhAnh: _linkHinhAnh,
            trangThai: TrangThai.DangXemXet,
            thoiGianTao: block.timestamp,
            nguoiGui: msg.sender
        });
        
        // Thêm feedback vào mảng
        allFeedbacks.push(newFeedback);
        
        // Lưu vị trí của feedback trong mảng để tìm kiếm nhanh
        feedbackIdToIndex[feedbackCounter] = allFeedbacks.length - 1;
        
        // Phát sự kiện thông báo feedback mới được tạo
        emit FeedbackCreated(
            feedbackCounter,
            _maSinhVien,
            _loaiGopY,
            msg.sender,
            block.timestamp
        );
        
        return feedbackCounter;
    }
    
    /**
     * @dev Hàm cho phép Admin cập nhật trạng thái của feedback
     * @param _id - ID của feedback cần cập nhật
     * @param _trangThaiMoi - Trạng thái mới (0: DangXemXet, 1: DaXuLy, 2: TuChoi)
     */
    function updateStatus(uint256 _id, TrangThai _trangThaiMoi) public onlyAdmin {
        // Kiểm tra ID có hợp lệ không
        require(_id > 0 && _id <= feedbackCounter, "ID feedback khong hop le!");
        
        // Lấy vị trí của feedback trong mảng
        uint256 index = feedbackIdToIndex[_id];
        
        // Kiểm tra feedback có tồn tại không
        require(index < allFeedbacks.length, "Feedback khong ton tai!");
        require(allFeedbacks[index].id == _id, "Feedback khong ton tai!");
        
        // Cập nhật trạng thái mới
        allFeedbacks[index].trangThai = _trangThaiMoi;
        
        // Phát sự kiện thông báo cập nhật trạng thái
        emit FeedbackStatusUpdated(_id, _trangThaiMoi, msg.sender);
    }
    
    /**
     * @dev Hàm lấy toàn bộ danh sách feedback
     * @return Mảng chứa tất cả các feedback trong hệ thống
     */
    function getAllFeedbacks() public view returns (Feedback[] memory) {
        return allFeedbacks;
    }
    
    /**
     * @dev Hàm lấy thông tin chi tiết của một feedback theo ID
     * @param _id - ID của feedback cần xem
     * @return Thông tin chi tiết của feedback
     */
    function getFeedbackById(uint256 _id) public view returns (Feedback memory) {
        require(_id > 0 && _id <= feedbackCounter, "ID feedback khong hop le!");
        uint256 index = feedbackIdToIndex[_id];
        require(index < allFeedbacks.length, "Feedback khong ton tai!");
        require(allFeedbacks[index].id == _id, "Feedback khong ton tai!");
        
        return allFeedbacks[index];
    }
    
    /**
     * @dev Hàm lấy tổng số feedback trong hệ thống
     * @return Tổng số feedback
     */
    function getTotalFeedbacks() public view returns (uint256) {
        return allFeedbacks.length;
    }
    
    /**
     * @dev Hàm lấy danh sách feedback theo trạng thái
     * @param _trangThai - Trạng thái cần lọc
     * @return Mảng các feedback có trạng thái tương ứng
     */
    function getFeedbacksByStatus(TrangThai _trangThai) public view returns (Feedback[] memory) {
        // Đếm số lượng feedback có trạng thái tương ứng
        uint256 count = 0;
        for (uint256 i = 0; i < allFeedbacks.length; i++) {
            if (allFeedbacks[i].trangThai == _trangThai) {
                count++;
            }
        }
        
        // Tạo mảng kết quả với kích thước phù hợp
        Feedback[] memory result = new Feedback[](count);
        uint256 resultIndex = 0;
        
        // Thêm các feedback vào mảng kết quả
        for (uint256 i = 0; i < allFeedbacks.length; i++) {
            if (allFeedbacks[i].trangThai == _trangThai) {
                result[resultIndex] = allFeedbacks[i];
                resultIndex++;
            }
        }
        
        return result;
    }
    
    /**
     * @dev Hàm thay đổi Admin (chỉ Admin hiện tại mới có quyền)
     * @param _adminMoi - Địa chỉ ví của Admin mới
     */
    function changeAdmin(address _adminMoi) public onlyAdmin {
        require(_adminMoi != address(0), "Dia chi Admin khong hop le!");
        admin = _adminMoi;
    }
}
