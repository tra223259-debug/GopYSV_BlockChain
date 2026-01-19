/**
 * Script liệt kê tất cả admin trong hệ thống
 */

const hre = require("hardhat");

async function main() {
  console.log('='.repeat(80));
  console.log('DANH SÁCH ADMIN TRONG HỆ THỐNG');
  console.log('='.repeat(80));

  // Load contract đã deploy
  const contractAddress = "0x01Cd4Ae8C8f8732e4081901e0144cef20311B8f1";
  
  console.log('\n📍 Contract Address:', contractAddress);

  // Kết nối đến contract
  const StudentFeedback = await hre.ethers.getContractFactory("StudentFeedback");
  const contract = StudentFeedback.attach(contractAddress);

  // Lấy admin chính
  const mainAdmin = await contract.admin();
  console.log('\n🛡️  ADMIN CHÍNH (Chủ sở hữu contract):');
  console.log('   Địa chỉ:', mainAdmin);
  console.log('   Quyền: Toàn quyền (thêm/xóa admin, cập nhật trạng thái)');

  // Kiểm tra một số địa chỉ phổ biến
  console.log('\n👥 DANH SÁCH ADMIN PHỤ:');
  
  const testAddresses = [
    "0x2741b53E1189A97B6C80019EA691e058292D368D",
    "0x9ce3501a5af234fe23a3d6f69a9d4b374a2f0324",
    // Thêm các địa chỉ khác cần kiểm tra vào đây
  ];

  let adminCount = 0;
  for (const addr of testAddresses) {
    try {
      const isAdmin = await contract.isAdmin(addr);
      if (isAdmin) {
        adminCount++;
        console.log(`   ${adminCount}. ${addr} ✅`);
      }
    } catch (error) {
      // Bỏ qua lỗi
    }
  }

  if (adminCount === 0) {
    console.log('   (Chưa có admin phụ nào)');
  }

  console.log('\n📊 THỐNG KÊ:');
  console.log('   Tổng số admin:', adminCount + 1); // +1 cho admin chính
  console.log('   - Admin chính: 1');
  console.log('   - Admin phụ:', adminCount);

  console.log('\n💡 GHI CHÚ:');
  console.log('   - Admin chính có toàn quyền (không thể xóa)');
  console.log('   - Admin phụ chỉ có quyền cập nhật trạng thái feedback');
  console.log('   - Để thêm admin: chạy "npx hardhat run scripts/add-admin.js --network hoodi"');
  
  console.log('\n' + '='.repeat(80));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ LỖI:', error);
    process.exit(1);
  });
