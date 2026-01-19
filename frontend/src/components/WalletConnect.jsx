/**
 * Component: WalletConnect
 * Hiển thị nút kết nối ví và thông tin ví
 */

import { useWallet } from '../hooks/useWallet';
import './WalletConnect.css';

const WalletConnect = () => {
  const {
    account,
    isConnected,
    isMetaMaskInstalled,
    chainId,
    balance,
    error,
    isConnecting,
    connectWallet,
    disconnectWallet,
    formatAddress
  } = useWallet();

  /**
   * Lấy tên mạng theo Chain ID
   */
  const getNetworkName = (chainId) => {
    const networks = {
      1: 'Ethereum Mainnet',
      5: 'Goerli Testnet',
      11155111: 'Sepolia Testnet',
      31337: 'Hardhat Local',
      137: 'Polygon Mainnet',
      80001: 'Mumbai Testnet',
      560048: 'Ethereum Hoodi'
    };
    return networks[chainId] || `Unknown Network (${chainId})`;
  };

  return (
    <div className="wallet-connect-container">
      <div className="wallet-card">
        <h2>🔐 Kết nối ví MetaMask</h2>
        
        {/* Hiển thị lỗi nếu có */}
        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        {/* Kiểm tra MetaMask đã cài chưa */}
        {!isMetaMaskInstalled && (
          <div className="warning-message">
            <p>❌ MetaMask chưa được cài đặt</p>
            <p>
              <a 
                href="https://metamask.io/download/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="download-link"
              >
                Tải MetaMask tại đây →
              </a>
            </p>
          </div>
        )}

        {/* Nút kết nối/ngắt kết nối */}
        <div className="button-container">
          {!isConnected ? (
            <button
              className="connect-button"
              onClick={connectWallet}
              disabled={!isMetaMaskInstalled || isConnecting}
            >
              {isConnecting ? '🔄 Đang kết nối...' : '🦊 Kết nối MetaMask'}
            </button>
          ) : (
            <button
              className="disconnect-button"
              onClick={disconnectWallet}
            >
              🔌 Ngắt kết nối
            </button>
          )}
        </div>

        {/* Hiển thị thông tin ví khi đã kết nối */}
        {isConnected && account && (
          <div className="wallet-info">
            <div className="info-section">
              <h3>📍 Thông tin ví</h3>
              
              <div className="info-item">
                <span className="info-label">Địa chỉ ví:</span>
                <span className="info-value address">
                  {formatAddress(account)}
                  <button
                    className="copy-button"
                    onClick={() => {
                      navigator.clipboard.writeText(account);
                      alert('Đã copy địa chỉ ví!');
                    }}
                    title="Copy địa chỉ đầy đủ"
                  >
                    📋
                  </button>
                </span>
              </div>

              <div className="info-item">
                <span className="info-label">Địa chỉ đầy đủ:</span>
                <span className="info-value full-address">{account}</span>
              </div>

              {balance && (
                <div className="info-item">
                  <span className="info-label">Số dư:</span>
                  <span className="info-value balance">
                    {parseFloat(balance).toFixed(4)} ETH
                  </span>
                </div>
              )}

              {chainId && (
                <div className="info-item">
                  <span className="info-label">Mạng:</span>
                  <span className="info-value">
                    {getNetworkName(chainId)}
                  </span>
                </div>
              )}

              {chainId && (
                <div className="info-item">
                  <span className="info-label">Chain ID:</span>
                  <span className="info-value">{chainId}</span>
                </div>
              )}
            </div>

            {/* Cảnh báo nếu không đúng mạng Hardhat */}
            {chainId && chainId !== 31337 && (
              <div className="warning-message">
                ⚠️ Bạn đang kết nối vào mạng <strong>{getNetworkName(chainId)}</strong>.
                <br />
                Để sử dụng với Hardhat Local, hãy chuyển sang mạng <strong>Localhost 8545</strong> trong MetaMask.
              </div>
            )}

            {/* Hướng dẫn thêm Hardhat Network vào MetaMask */}
            {chainId && chainId !== 31337 && (
              <div className="info-box">
                <h4>📌 Cách thêm Hardhat Network vào MetaMask:</h4>
                <ol>
                  <li>Mở MetaMask</li>
                  <li>Click vào dropdown mạng (phía trên)</li>
                  <li>Chọn "Add network" → "Add network manually"</li>
                  <li>Điền thông tin:
                    <ul>
                      <li><strong>Network name:</strong> Hardhat Local</li>
                      <li><strong>RPC URL:</strong> http://127.0.0.1:8545</li>
                      <li><strong>Chain ID:</strong> 31337</li>
                      <li><strong>Currency symbol:</strong> ETH</li>
                    </ul>
                  </li>
                  <li>Nhấn "Save"</li>
                </ol>
              </div>
            )}

            {chainId === 31337 && (
              <div className="success-message">
                ✅ Bạn đã kết nối đúng mạng Hardhat Local!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletConnect;
