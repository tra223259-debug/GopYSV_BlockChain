/**
 * Script test gửi transaction thực tế đến contract
 * Để debug vấn đề vote bị treo
 */

const { ethers } = require('ethers');
require('dotenv').config();

async function testRealVote() {
  console.log('='.repeat(80));
  console.log('TEST GỬI TRANSACTION VOTE THỰC TẾ');
  console.log('='.repeat(80));

  // Load config
  const contractConfig = require('./frontend/src/utils/contractConfig.json');
  const privateKey = process.env.PRIVATE_KEY;

  if (!privateKey) {
    console.log('❌ Không tìm thấy PRIVATE_KEY trong file .env');
    return;
  }

  console.log('\n📍 Contract Address:', contractConfig.contractAddress);
  console.log('🌐 Network: Hoodi Testnet (560048)');
  console.log('🔗 RPC: https://0xrpc.io/hoodi');

  // Kết nối
  const provider = new ethers.JsonRpcProvider('https://0xrpc.io/hoodi');
  const wallet = new ethers.Wallet(privateKey, provider);
  
  console.log('\n💰 Wallet Address:', wallet.address);
  
  const balance = await provider.getBalance(wallet.address);
  console.log('💵 Balance:', ethers.formatEther(balance), 'ETH');

  if (balance === 0n) {
    console.log('❌ Không có ETH để trả gas!');
    return;
  }

  // Tạo contract instance
  const contract = new ethers.Contract(
    contractConfig.contractAddress,
    contractConfig.contractABI,
    wallet
  );

  // Lấy danh sách feedbacks
  console.log('\n📋 Lấy danh sách feedbacks...');
  const feedbacks = await contract.getAllFeedbacks();
  console.log('Số lượng feedbacks:', feedbacks.length);

  if (feedbacks.length === 0) {
    console.log('❌ Không có feedback nào để vote!');
    return;
  }

  // Chọn feedback đầu tiên
  const feedbackId = feedbacks[0].id;
  console.log('\n🎯 Sẽ vote cho feedback #' + feedbackId.toString());
  console.log('   - Mã SV:', feedbacks[0].maSinhVien);
  console.log('   - Nội dung:', feedbacks[0].noiDung.substring(0, 50) + '...');
  console.log('   - Vote hiện tại:', feedbacks[0].voteCount.toString());

  // Kiểm tra đã vote chưa
  console.log('\n🔍 Kiểm tra đã vote chưa...');
  const hasVoted = await contract.hasVoted(feedbackId, wallet.address);
  console.log('   Kết quả:', hasVoted ? 'ĐÃ VOTE' : 'CHƯA VOTE');

  if (hasVoted) {
    console.log('\n⚠️ Wallet này đã vote cho feedback này rồi!');
    console.log('Không thể vote lại.');
    return;
  }

  // Estimate gas
  console.log('\n⛽ Estimate gas...');
  try {
    const gasEstimate = await contract.upvoteFeedback.estimateGas(feedbackId);
    console.log('   Gas estimate:', gasEstimate.toString());
  } catch (error) {
    console.log('❌ Lỗi estimate gas:', error.message);
    return;
  }

  // Gửi transaction
  console.log('\n📤 Đang gửi transaction...');
  console.log('⏰ Đợi 5 giây trước khi gửi...');
  await new Promise(resolve => setTimeout(resolve, 5000));

  try {
    const tx = await contract.upvoteFeedback(feedbackId, {
      gasLimit: 200000
    });
    
    console.log('✅ Transaction đã gửi!');
    console.log('   Hash:', tx.hash);
    console.log('   Nonce:', tx.nonce);
    console.log('   🔗 Explorer: https://hoodscan.com/tx/' + tx.hash);

    console.log('\n⏰ Đang chờ confirmation...');
    const receipt = await tx.wait();

    console.log('\n🎉 VOTE THÀNH CÔNG!');
    console.log('   Block:', receipt.blockNumber);
    console.log('   Gas used:', receipt.gasUsed.toString());
    console.log('   Status:', receipt.status === 1 ? 'Success' : 'Failed');

    // Kiểm tra lại vote count
    const updatedFeedback = await contract.getFeedbackById(feedbackId);
    console.log('   Vote count mới:', updatedFeedback.voteCount.toString());

  } catch (error) {
    console.log('\n❌ LỖI KHI GỬI TRANSACTION:');
    console.log('   Message:', error.message);
    console.log('   Code:', error.code);
    
    if (error.transaction) {
      console.log('   Transaction data:', error.transaction);
    }
  }

  console.log('\n' + '='.repeat(80));
}

testRealVote().catch(console.error);
