/**
 * Script thêm admin mới vào Smart Contract
 * Chỉ admin chính (người deploy contract) mới có quyền chạy script này
 */

const hre = require("hardhat");

async function main() {
  console.log('='.repeat(80));
  console.log('THÊM ADMIN MỚI VÀO SMART CONTRACT');
  console.log('='.repeat(80));

  // Địa chỉ admin mới cần thêm (thay đổi địa chỉ này)
  const newAdminAddress = "0xEbad39bA9b481A454256CA5e9c60849A99b364b0"; // <--- THAY ĐỊA CHỈ VÍ CỦA ADMIN MỚI VÀO ĐÂY
  
  if (newAdminAddress === "0x...") {
    console.log('\n❌ LỖI: Vui lòng thay địa chỉ admin mới vào biến newAdminAddress!');
    console.log('   Mở file scripts/add-admin.js và sửa dòng 12');
    return;
  }

  // Load contract đã deploy
  const contractAddress = "0x01Cd4Ae8C8f8732e4081901e0144cef20311B8f1"; // Địa chỉ contract mới (đã cập nhật)
  
  console.log('\n📍 Contract Address:', contractAddress);
  console.log('👤 Admin mới:', newAdminAddress);

  // Lấy signer (người thực hiện transaction)
  const [signer] = await hre.ethers.getSigners();
  console.log('📝 Signer (Admin chính):', signer.address);

  // Kết nối đến contract
  const StudentFeedback = await hre.ethers.getContractFactory("StudentFeedback");
  const contract = StudentFeedback.attach(contractAddress);

  // Kiểm tra xem signer có phải admin chính không
  const adminAddress = await contract.admin();
  console.log('🛡️  Admin chính của contract:', adminAddress);

  if (signer.address.toLowerCase() !== adminAddress.toLowerCase()) {
    console.log('\n❌ LỖI: Bạn không phải admin chính!');
    console.log('   Chỉ admin chính mới có quyền thêm admin mới.');
    console.log('   Vui lòng sử dụng ví admin chính để chạy script này.');
    return;
  }

  // Kiểm tra xem địa chỉ mới đã là admin chưa
  const isAlreadyAdmin = await contract.isAdmin(newAdminAddress);
  if (isAlreadyAdmin) {
    console.log('\n⚠️  Địa chỉ này đã là admin rồi!');
    return;
  }

  // Thêm admin mới
  console.log('\n⏰ Đang gửi transaction để thêm admin...');
  const tx = await contract.addAdmin(newAdminAddress);
  console.log('📤 Transaction hash:', tx.hash);

  console.log('⏰ Đang chờ confirmation...');
  await tx.wait();

  // Xác nhận
  const isNowAdmin = await contract.isAdmin(newAdminAddress);
  
  if (isNowAdmin) {
    console.log('\n✅ THÀNH CÔNG! Đã thêm admin mới.');
    console.log('   Địa chỉ:', newAdminAddress);
    console.log('   Quyền: Có thể cập nhật trạng thái feedback');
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
