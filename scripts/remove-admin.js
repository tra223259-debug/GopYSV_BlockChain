/**
 * Script xóa admin khỏi Smart Contract
 * Chỉ admin chính (người deploy contract) mới có quyền chạy script này
 */

const hre = require("hardhat");

async function main() {
  console.log('='.repeat(80));
  console.log('XÓA ADMIN KHỎI SMART CONTRACT');
  console.log('='.repeat(80));

  // Địa chỉ admin cần xóa (thay đổi địa chỉ này)
  const adminToRemove = "0x..."; // <--- THAY ĐỊA CHỈ ADMIN CẦN XÓA VÀO ĐÂY
  
  if (adminToRemove === "0x...") {
    console.log('\n❌ LỖI: Vui lòng thay địa chỉ admin cần xóa vào biến adminToRemove!');
    console.log('   Mở file scripts/remove-admin.js và sửa dòng 12');
    return;
  }

  // Load contract đã deploy
  const contractAddress = "0x01Cd4Ae8C8f8732e4081901e0144cef20311B8f1";
  
  console.log('\n📍 Contract Address:', contractAddress);
  console.log('👤 Admin cần xóa:', adminToRemove);

  // Lấy signer (người thực hiện transaction)
  const [signer] = await hre.ethers.getSigners();
  console.log('📝 Signer (Admin chính):', signer.address);

  // Kết nối đến contract
  const StudentFeedback = await hre.ethers.getContractFactory("StudentFeedback");
  const contract = StudentFeedback.attach(contractAddress);

  // Kiểm tra xem signer có phải admin chính không
  const mainAdmin = await contract.admin();
  console.log('🛡️  Admin chính của contract:', mainAdmin);

  if (signer.address.toLowerCase() !== mainAdmin.toLowerCase()) {
    console.log('\n❌ LỖI: Bạn không phải admin chính!');
    console.log('   Chỉ admin chính mới có quyền xóa admin.');
    console.log('   Vui lòng sử dụng ví admin chính để chạy script này.');
    return;
  }

  // Kiểm tra không thể xóa admin chính
  if (adminToRemove.toLowerCase() === mainAdmin.toLowerCase()) {
    console.log('\n❌ LỖI: Không thể xóa admin chính!');
    console.log('   Admin chính không thể bị xóa khỏi hệ thống.');
    return;
  }

  // Kiểm tra xem địa chỉ có phải admin không
  const isCurrentlyAdmin = await contract.isAdmin(adminToRemove);
  if (!isCurrentlyAdmin) {
    console.log('\n⚠️  Địa chỉ này không phải admin!');
    console.log('   Không cần xóa.');
    return;
  }

  // Xóa admin
  console.log('\n⏰ Đang gửi transaction để xóa admin...');
  const tx = await contract.removeAdmin(adminToRemove);
  console.log('📤 Transaction hash:', tx.hash);

  console.log('⏰ Đang chờ confirmation...');
  await tx.wait();

  // Xác nhận
  const isStillAdmin = await contract.isAdmin(adminToRemove);
  
  if (!isStillAdmin) {
    console.log('\n✅ THÀNH CÔNG! Đã xóa admin.');
    console.log('   Địa chỉ:', adminToRemove);
    console.log('   Quyền: Đã bị thu hồi, không còn quyền admin');
  } else {
    console.log('\n❌ Có lỗi xảy ra, vui lòng thử lại.');
  }

  console.log('\n' + '='.repeat(80));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ LỖI:', error);
    process.exit(1);
  });
