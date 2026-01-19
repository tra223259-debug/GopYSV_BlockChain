/**
 * Cấu hình Blockchain
 * File này chứa thông tin kết nối đến Smart Contract
 */

require('dotenv').config();
const contractABI = require('./StudentFeedback.json');

module.exports = {
  // URL kết nối đến Blockchain (Ethereum Hoodi Testnet)
  blockchainUrl: process.env.BLOCKCHAIN_URL || 'https://0xrpc.io/hoodi',
  
  // Địa chỉ Smart Contract sau khi deploy
  contractAddress: process.env.CONTRACT_ADDRESS || '0x8FA0Fe7A757B2948261C10f53b5afc242D640302',
  
  // ABI (Application Binary Interface) của Smart Contract
  // ABI định nghĩa cách gọi các hàm trong contract
  contractABI: contractABI.abi,
  
  // Thông tin Admin
  admin: {
    address: process.env.ADMIN_ADDRESS,
    privateKey: process.env.ADMIN_PRIVATE_KEY
  },
  
  // Thông tin Test User (để test chức năng)
  testUser: {
    address: process.env.TEST_USER_ADDRESS,
    privateKey: process.env.TEST_USER_PRIVATE_KEY
  },
  
  // Chain ID của mạng Ethereum Hoodi
  chainId: 560048
};
