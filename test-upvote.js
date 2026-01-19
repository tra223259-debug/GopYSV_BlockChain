/**
 * Script test chức năng upvote
 */

const contractConfig = require('./frontend/src/utils/contractConfig.json');

console.log('='.repeat(60));
console.log('KIỂM TRA ABI CONTRACT');
console.log('='.repeat(60));

console.log('\n📍 Contract Address:', contractConfig.contractAddress);

// Tìm hàm upvoteFeedback trong ABI
const upvoteFunction = contractConfig.contractABI.find(item => 
  item.type === 'function' && item.name === 'upvoteFeedback'
);

if (upvoteFunction) {
  console.log('\n✅ Tìm thấy hàm upvoteFeedback trong ABI');
  console.log('📋 Chi tiết hàm:');
  console.log(JSON.stringify(upvoteFunction, null, 2));
} else {
  console.log('\n❌ KHÔNG tìm thấy hàm upvoteFeedback trong ABI!');
  console.log('⚠️  Frontend không thể gọi hàm upvote!');
}

// Tìm event FeedbackUpvoted
const upvoteEvent = contractConfig.contractABI.find(item => 
  item.type === 'event' && item.name === 'FeedbackUpvoted'
);

if (upvoteEvent) {
  console.log('\n✅ Tìm thấy event FeedbackUpvoted trong ABI');
  console.log('📋 Chi tiết event:');
  console.log(JSON.stringify(upvoteEvent, null, 2));
} else {
  console.log('\n❌ KHÔNG tìm thấy event FeedbackUpvoted trong ABI!');
}

// Tìm mapping hasVoted
const hasVotedFunction = contractConfig.contractABI.find(item => 
  item.type === 'function' && item.name === 'hasVoted'
);

if (hasVotedFunction) {
  console.log('\n✅ Tìm thấy hàm hasVoted trong ABI');
} else {
  console.log('\n❌ KHÔNG tìm thấy hàm hasVoted trong ABI!');
}

// Kiểm tra struct Feedback có voteCount không
const allFeedbacksFunction = contractConfig.contractABI.find(item => 
  item.type === 'function' && item.name === 'getAllFeedbacks'
);

if (allFeedbacksFunction) {
  console.log('\n✅ Tìm thấy hàm getAllFeedbacks trong ABI');
  const outputs = allFeedbacksFunction.outputs;
  if (outputs && outputs[0] && outputs[0].components) {
    const voteCountField = outputs[0].components.find(c => c.name === 'voteCount');
    if (voteCountField) {
      console.log('✅ Struct Feedback có trường voteCount');
    } else {
      console.log('❌ Struct Feedback KHÔNG có trường voteCount!');
    }
  }
}

console.log('\n' + '='.repeat(60));
console.log('HƯỚNG DẪN SỬA LỖI');
console.log('='.repeat(60));
console.log('\n1. Đảm bảo đã compile contract mới: npx hardhat compile');
console.log('2. Đã deploy contract mới: npx hardhat run scripts/deploy.js --network hoodi');
console.log('3. Đã cập nhật ABI (file này đã tự động cập nhật)');
console.log('4. QUAN TRỌNG: Refresh lại trang web (Ctrl+F5) hoặc restart frontend');
console.log('\nĐể restart frontend:');
console.log('   cd frontend');
console.log('   npm run dev');
console.log('\n');
