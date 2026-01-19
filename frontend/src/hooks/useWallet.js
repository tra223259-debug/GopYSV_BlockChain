/**
 * Custom Hook: useWallet
 * Quản lý kết nối với MetaMask Wallet
 * 
 * Chức năng:
 * 1. Kiểm tra MetaMask đã cài đặt chưa
 * 2. Kết nối ví (Connect Wallet)
 * 3. Lưu địa chỉ ví vào state
 * 4. Theo dõi thay đổi tài khoản và mạng
 * 5. Ngắt kết nối
 */

import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

export const useWallet = () => {
  // States
  const [account, setAccount] = useState(null); // Địa chỉ ví hiện tại
  const [isConnected, setIsConnected] = useState(false); // Trạng thái kết nối
  const [isMetaMaskInstalled, setIsMetaMaskInstalled] = useState(false); // MetaMask đã cài chưa
  const [chainId, setChainId] = useState(null); // Chain ID hiện tại
  const [balance, setBalance] = useState(null); // Số dư ETH
  const [error, setError] = useState(null); // Lỗi nếu có
  const [isConnecting, setIsConnecting] = useState(false); // Đang kết nối

  /**
   * Kiểm tra MetaMask đã được cài đặt chưa
   */
  const checkMetaMaskInstalled = useCallback(() => {
    if (typeof window.ethereum !== 'undefined') {
      setIsMetaMaskInstalled(true);
      console.log('✅ MetaMask đã được cài đặt');
      return true;
    } else {
      setIsMetaMaskInstalled(false);
      console.log('❌ MetaMask chưa được cài đặt');
      return false;
    }
  }, []);

  /**
   * Lấy số dư ETH của tài khoản
   */
  const getBalance = useCallback(async (address) => {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const balance = await provider.getBalance(address);
      const balanceInEth = ethers.formatEther(balance);
      setBalance(balanceInEth);
      return balanceInEth;
    } catch (error) {
      console.error('Lỗi khi lấy số dư:', error);
      return null;
    }
  }, []);

  /**
   * Kết nối với MetaMask
   * @returns {Promise<string|null>} Địa chỉ ví hoặc null nếu thất bại
   */
  const connectWallet = useCallback(async () => {
    // Kiểm tra MetaMask
    if (!checkMetaMaskInstalled()) {
      const errorMsg = 'Vui lòng cài đặt MetaMask để tiếp tục!';
      setError(errorMsg);
      alert(errorMsg + '\n\nTải MetaMask tại: https://metamask.io/download/');
      return null;
    }

    setIsConnecting(true);
    setError(null);

    try {
      console.log('🔄 Đang yêu cầu kết nối MetaMask...');

      // Chuyển sang mạng Ethereum Hoodi trước khi connect
      const HOODI_CHAIN_ID = '0x88bb0'; // 560048 in hex
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: HOODI_CHAIN_ID }],
        });
        console.log('✅ Đã chuyển sang Ethereum Hoodi');
      } catch (switchError) {
        // Nếu mạng chưa tồn tại (error code 4902), thêm mạng mới
        if (switchError.code === 4902) {
          try {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: HOODI_CHAIN_ID,
                chainName: 'Ethereum Hoodi',
                rpcUrls: ['https://0xrpc.io/hoodi'],
                nativeCurrency: {
                  name: 'ETH',
                  symbol: 'ETH',
                  decimals: 18
                },
                blockExplorerUrls: ['https://light-hoodi.beaconcha.in']
              }],
            });
            console.log('✅ Đã thêm mạng Ethereum Hoodi');
          } catch (addError) {
            console.error('❌ Không thể thêm mạng Ethereum Hoodi:', addError);
            throw new Error('Vui lòng thêm mạng Ethereum Hoodi thủ công trong MetaMask');
          }
        } else {
          console.error('❌ Không thể chuyển mạng:', switchError);
        }
      }

      // Yêu cầu quyền truy cập tài khoản
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      if (accounts.length === 0) {
        throw new Error('Không tìm thấy tài khoản nào');
      }

      const selectedAccount = accounts[0];
      setAccount(selectedAccount);
      setIsConnected(true);

      // Lấy Chain ID
      const chainIdHex = await window.ethereum.request({
        method: 'eth_chainId'
      });
      const chainIdDec = parseInt(chainIdHex, 16);
      setChainId(chainIdDec);

      // Kiểm tra xem có đúng mạng Ethereum Hoodi không
      if (chainIdDec !== 560048) {
        console.warn('⚠️ Cảnh báo: Bạn không ở trên mạng Ethereum Hoodi (Chain ID: ' + chainIdDec + ')');
      }

      // Lấy số dư
      await getBalance(selectedAccount);

      console.log('✅ Kết nối thành công!');
      console.log('   Địa chỉ ví:', selectedAccount);
      console.log('   Chain ID:', chainIdDec);

      return selectedAccount;

    } catch (error) {
      console.error('❌ Lỗi khi kết nối ví:', error);
      
      let errorMessage = 'Không thể kết nối với MetaMask';
      
      if (error.code === 4001) {
        errorMessage = 'Bạn đã từ chối kết nối ví';
      } else if (error.code === -32002) {
        errorMessage = 'Yêu cầu kết nối đang chờ xử lý. Vui lòng kiểm tra MetaMask';
      }
      
      setError(errorMessage);
      return null;

    } finally {
      setIsConnecting(false);
    }
  }, [checkMetaMaskInstalled, getBalance]);

  /**
   * Ngắt kết nối ví (chỉ clear state, không thực sự disconnect MetaMask)
   */
  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setIsConnected(false);
    setBalance(null);
    setChainId(null);
    setError(null);
    console.log('🔌 Đã ngắt kết nối ví');
  }, []);

  /**
   * Format địa chỉ ví (hiển thị ngắn gọn)
   * VD: 0x1234...5678
   */
  const formatAddress = useCallback((address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  }, []);

  /**
   * Chuyển đổi mạng
   */
  const switchNetwork = useCallback(async (chainId) => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainId.toString(16)}` }],
      });
      return true;
    } catch (error) {
      console.error('Lỗi khi chuyển mạng:', error);
      setError('Không thể chuyển mạng');
      return false;
    }
  }, []);

  /**
   * Kiểm tra xem đã kết nối vào đúng mạng chưa
   * @param {number} expectedChainId - Chain ID mong muốn
   */
  const isCorrectNetwork = useCallback((expectedChainId) => {
    return chainId === expectedChainId;
  }, [chainId]);

  /**
   * Lắng nghe sự kiện thay đổi tài khoản
   */
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = async (accounts) => {
      console.log('🔄 Tài khoản đã thay đổi');
      
      if (accounts.length === 0) {
        // User đã disconnect tất cả tài khoản
        disconnectWallet();
      } else {
        // User đã chuyển tài khoản
        const newAccount = accounts[0];
        setAccount(newAccount);
        await getBalance(newAccount);
        console.log('   Tài khoản mới:', newAccount);
      }
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
    };
  }, [disconnectWallet, getBalance]);

  /**
   * Lắng nghe sự kiện thay đổi mạng
   */
  useEffect(() => {
    if (!window.ethereum) return;

    const handleChainChanged = (chainIdHex) => {
      const newChainId = parseInt(chainIdHex, 16);
      console.log('🔄 Mạng đã thay đổi');
      console.log('   Chain ID mới:', newChainId);
      setChainId(newChainId);
      
      // Reload trang khi đổi mạng (recommended by MetaMask)
      window.location.reload();
    };

    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, []);

  /**
   * Kiểm tra MetaMask khi component mount
   */
  useEffect(() => {
    checkMetaMaskInstalled();
  }, [checkMetaMaskInstalled]);

  /**
   * Kiểm tra xem đã kết nối trước đó chưa
   * (Tự động kết nối lại nếu user đã cho phép trước đó)
   */
  useEffect(() => {
    const checkConnection = async () => {
      if (!window.ethereum) return;

      try {
        const accounts = await window.ethereum.request({
          method: 'eth_accounts'
        });

        if (accounts.length > 0) {
          const account = accounts[0];
          setAccount(account);
          setIsConnected(true);

          // Lấy chain ID
          const chainIdHex = await window.ethereum.request({
            method: 'eth_chainId'
          });
          setChainId(parseInt(chainIdHex, 16));

          // Lấy số dư
          await getBalance(account);

          console.log('✅ Đã tự động kết nối lại với ví:', account);
        }
      } catch (error) {
        console.error('Lỗi khi kiểm tra kết nối:', error);
      }
    };

    checkConnection();
  }, [getBalance]);

  // Return các giá trị và hàm để component sử dụng
  return {
    // States
    account,              // Địa chỉ ví (string | null)
    isConnected,          // Đã kết nối chưa (boolean)
    isMetaMaskInstalled,  // MetaMask đã cài chưa (boolean)
    chainId,              // Chain ID hiện tại (number | null)
    balance,              // Số dư ETH (string | null)
    error,                // Thông báo lỗi (string | null)
    isConnecting,         // Đang kết nối (boolean)

    // Functions
    connectWallet,        // Hàm kết nối ví
    disconnectWallet,     // Hàm ngắt kết nối
    formatAddress,        // Hàm format địa chỉ
    switchNetwork,        // Hàm chuyển mạng
    isCorrectNetwork,     // Kiểm tra mạng đúng không
  };
};
