/**
 * Script test kết nối và vote contract
 */

const { ethers } = require('ethers');
const contractConfig = require('./frontend/src/utils/contractConfig.json');

async function testVoteContract() {
  console.log('='.repeat(80));
  console.log('KIỂM TRA KẾT NỐI VÀ CHỨC NĂNG VOTE CONTRACT');
  console.log('='.repeat(80));

  // 1. Kiểm tra thông tin contract
  console.log('\n📍 Contract Address:', contractConfig.contractAddress);
  console.log('🌐 Network: Hoodi Testnet');
  console.log('🔗 RPC URL: https://0xrpc.io/hoodi');

  // 2. Kết nối provider
  console.log('\n⏳ Đang kết nối đến network...');
  const provider = new ethers.JsonRpcProvider('https://0xrpc.io/hoodi');

  try {
    // 3. Lấy thông tin network
    const network = await provider.getNetwork();
    console.log('✅ Đã kết nối thành công!');
    console.log('   Chain ID:', network.chainId.toString());

    // 4. Tạo contract instance
    const contract = new ethers.Contract(
      contractConfig.contractAddress,
      contractConfig.contractABI,
      provider
    );

    // 5. Kiểm tra contract có tồn tại không
    const code = await provider.getCode(contractConfig.contractAddress);
    if (code === '0x') {
      console.log('\n❌ LỖI: Contract không tồn tại tại địa chỉ này!');
      console.log('   Có thể bạn chưa deploy hoặc địa chỉ sai.');
      return;
    }
    console.log('✅ Contract đã được deploy');

    // 6. Lấy thông tin từ contract
    console.log('\n📊 THÔNG TIN TỪ CONTRACT:');
    
    const feedbackCounter = await contract.feedbackCounter();
    console.log('   Tổng số feedback:', feedbackCounter.toString());

    const adminAddress = await contract.admin();
    console.log('   Admin address:', adminAddress);

    // 7. Lấy tất cả feedbacks
    const feedbacks = await contract.getAllFeedbacks();
    console.log('   Số lượng feedbacks trong mảng:', feedbacks.length);

    if (feedbacks.length > 0) {
      console.log('\n📋 DANH SÁCH FEEDBACKS:');
      for (let i = 0; i < Math.min(feedbacks.length, 5); i++) {
        const fb = feedbacks[i];
        console.log(`\n   Feedback #${fb.id.toString()}:`);
        console.log(`   - Mã SV: ${fb.maSinhVien}`);
        console.log(`   - Loại: ${fb.loaiGopY}`);
        console.log(`   - Nội dung: ${fb.noiDung.substring(0, 50)}...`);
        console.log(`   - Vote Count: ${fb.voteCount.toString()}`);
        console.log(`   - Người gửi: ${fb.nguoiGui}`);
      }

      // 8. Test kiểm tra hasVoted
      console.log('\n🔍 TEST FUNCTION hasVoted:');
      const testAddress = '0x9ce3501a5af234fe23a3d6f69a9d4b374a2f0324';
      const testFeedbackId = feedbacks[0].id;
      
      try {
        const hasVoted = await contract.hasVoted(testFeedbackId, testAddress);
        console.log(`   Address ${testAddress}`);
        console.log(`   Đã vote cho feedback #${testFeedbackId}: ${hasVoted ? 'CÓ' : 'CHƯA'}`);
      } catch (e) {
        console.log('   ❌ Lỗi khi gọi hasVoted:', e.message);
      }
    }

    // 9. Kiểm tra các functions có trong ABI
    console.log('\n✅ CÁC FUNCTION QUAN TRỌNG:');
    const functions = contractConfig.contractABI.filter(item => item.type === 'function');
    const importantFuncs = ['upvoteFeedback', 'hasVoted', 'getAllFeedbacks', 'createFeedback'];
    importantFuncs.forEach(funcName => {
      const found = functions.find(f => f.name === funcName);
      console.log(`   ${found ? '✅' : '❌'} ${funcName}`);
    });

  } catch (error) {
    console.error('\n❌ LỖI:', error.message);
    
    if (error.message.includes('network')) {
      console.log('\n⚠️  Có thể lỗi kết nối mạng. Kiểm tra:');
      console.log('   1. Kết nối internet');
      console.log('   2. RPC URL có đúng không');
      console.log('   3. Network Hoodi Testnet có hoạt động không');
    }
  }

  console.log('\n' + '='.repeat(80));
}

testVoteContract().catch(console.error);
