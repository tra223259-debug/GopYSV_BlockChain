/**
 * Component: Navbar
 * Menu điều hướng chuẩn Web3
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { useContract } from '../hooks/useContract';
import './Navbar.css';

const Navbar = () => {
  const { account, isConnected, connectWallet } = useWallet();
  const { checkIsAdmin } = useContract();
  const [isAdmin, setIsAdmin] = useState(false);

  // Kiểm tra quyền admin từ Smart Contract
  useEffect(() => {
    const checkAdmin = async () => {
      if (isConnected && account) {
        const adminStatus = await checkIsAdmin(account);
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
    };
    checkAdmin();
  }, [isConnected, account]);

  // Format địa chỉ ví rút gọn
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo và tên - Trái */}
        <div className="navbar-left">
          <Link to="/" className="navbar-logo">
            <span className="logo-icon">🎓</span>
            <span className="logo-text">Hệ thống Góp Ý Sinh Viên</span>
          </Link>
        </div>

        {/* Navigation Links - Giữa */}
        <div className="navbar-center">
          <Link to="/" className="nav-link">
            <span className="link-icon">🏠</span>
            Cộng đồng
          </Link>
          <Link to="/create" className="nav-link">
            <span className="link-icon">📝</span>
            Gửi góp ý
          </Link>
          {isAdmin && (
            <Link to="/admin" className="nav-link admin-link">
              <span className="link-icon">👔</span>
              Quản trị
            </Link>
          )}
        </div>

        {/* Wallet Connection - Phải */}
        <div className="navbar-right">
          {!isConnected ? (
            <button onClick={connectWallet} className="connect-wallet-btn">
              <span className="wallet-icon">🦊</span>
              Connect Wallet
            </button>
          ) : (
            <div className="wallet-info">
              <div className="wallet-address">
                <span className="address-badge">{formatAddress(account)}</span>
                {isAdmin && <span className="admin-badge">Admin</span>}
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
