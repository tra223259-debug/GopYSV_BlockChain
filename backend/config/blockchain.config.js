/**
 * Cấu hình Blockchain
 * File này chứa thông tin kết nối đến Smart Contract
 */

require('dotenv').config();
const contractABI = require('./StudentFeedback.json');

module.exports = {
  // URL kết nối đến Blockchain (Hardhat Network hoặc localhost)
  blockchainUrl: process.env.BLOCKCHAIN_URL || 'http://127.0.0.1:8545',
  
  // Địa chỉ Smart Contract sau khi deploy
  contractAddress: process.env.CONTRACT_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3',
  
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
  
  // Chain ID của mạng Hardhat
  chainId: 31337
};
