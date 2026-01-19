// Script deploy Smart Contract StudentFeedback lên mạng Blockchain
const hre = require("hardhat");

async function main() {
  console.log("=".repeat(60));
  console.log("🚀 BẮT ĐẦU DEPLOY SMART CONTRACT STUDENTFEEDBACK");
  console.log("=".repeat(60));

  // Lấy thông tin tài khoản đang deploy
  const [deployer] = await hre.ethers.getSigners();
  console.log("\n📝 Thông tin tài khoản deploy:");
  console.log("   Địa chỉ:", deployer.address);
  
  // Lấy số dư của tài khoản
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("   Số dư:", hre.ethers.formatEther(balance), "ETH");

  console.log("\n⏳ Đang compile và deploy contract...");
  
  // Lấy Contract Factory của StudentFeedback
  const StudentFeedback = await hre.ethers.getContractFactory("StudentFeedback");
  
  // Deploy contract (không cần tham số vì constructor không có tham số)
  const studentFeedback = await StudentFeedback.deploy();
  
  // Chờ contract được deploy hoàn tất
  await studentFeedback.waitForDeployment();
  
  // Lấy địa chỉ contract sau khi deploy
  const contractAddress = await studentFeedback.getAddress();
  
  console.log("\n✅ DEPLOY THÀNH CÔNG!");
  console.log("=".repeat(60));
  console.log("📍 Địa chỉ Contract StudentFeedback:");
  console.log("   ", contractAddress);
  console.log("=".repeat(60));
  
  // Lấy thông tin Admin (người deploy là Admin)
  const admin = await studentFeedback.admin();
  console.log("\n👤 Địa chỉ Admin:");
  console.log("   ", admin);
  
  // Kiểm tra số lượng feedback ban đầu
  const totalFeedbacks = await studentFeedback.getTotalFeedbacks();
  console.log("\n📊 Tổng số feedback ban đầu:", totalFeedbacks.toString());
  
  console.log("\n" + "=".repeat(60));
  console.log("🎉 HOÀN TẤT QUÁ TRÌNH DEPLOY!");
  console.log("=".repeat(60));
  
  // Lưu địa chỉ contract vào file để sử dụng sau này
  const fs = require("fs");
  const contractInfo = {
    contractName: "StudentFeedback",
    contractAddress: contractAddress,
    admin: admin,
    deployedAt: new Date().toISOString(),
    network: hre.network.name,
    deployer: deployer.address
  };
  
  // Tạo thư mục deployments nếu chưa có
  if (!fs.existsSync("./deployments")) {
    fs.mkdirSync("./deployments");
  }
  
  // Lưu thông tin contract
  fs.writeFileSync(
    `./deployments/StudentFeedback-${hre.network.name}.json`,
    JSON.stringify(contractInfo, null, 2)
  );
  
  console.log("\n💾 Thông tin contract đã được lưu vào:");
  console.log(`   ./deployments/StudentFeedback-${hre.network.name}.json`);
  console.log("\n");
}

// Chạy hàm main và xử lý lỗi
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ LỖI KHI DEPLOY:");
    console.error(error);
    process.exit(1);
  });
