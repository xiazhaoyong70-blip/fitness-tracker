import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '15px 30px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
      position: 'sticky',
      top: 0,
      zIndex: 1000
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '24px' }}>🏃</span>
        <span style={{ 
          color: 'white', 
          fontSize: '22px', 
          fontWeight: '700',
          letterSpacing: '-0.5px'
        }}>
          健身打卡
        </span>
      </div>

      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <Link 
          to="/dashboard" 
          style={{
            color: isActive('/dashboard') ? 'white' : 'rgba(255,255,255,0.8)',
            textDecoration: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            fontWeight: isActive('/dashboard') ? '600' : '500',
            transition: 'all 0.2s ease',
            borderBottom: isActive('/dashboard') ? '3px solid white' : '3px solid transparent',
            marginBottom: isActive('/dashboard') ? '-3px' : '0'
          }}
          onMouseEnter={(e) => {
            if (!isActive('/dashboard')) {
              e.target.style.backgroundColor = 'rgba(255,255,255,0.1)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isActive('/dashboard')) {
              e.target.style.backgroundColor = 'transparent';
            }
          }}
        >
          首页
        </Link>
        <Link 
          to="/records" 
          style={{
            color: isActive('/records') ? 'white' : 'rgba(255,255,255,0.8)',
            textDecoration: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            fontWeight: isActive('/records') ? '600' : '500',
            transition: 'all 0.2s ease',
            borderBottom: isActive('/records') ? '3px solid white' : '3px solid transparent',
            marginBottom: isActive('/records') ? '-3px' : '0'
          }}
          onMouseEnter={(e) => {
            if (!isActive('/records')) {
              e.target.style.backgroundColor = 'rgba(255,255,255,0.1)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isActive('/records')) {
              e.target.style.backgroundColor = 'transparent';
            }
          }}
        >
          记录
        </Link>
        <Link 
          to="/statistics" 
          style={{
            color: isActive('/statistics') ? 'white' : 'rgba(255,255,255,0.8)',
            textDecoration: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            fontWeight: isActive('/statistics') ? '600' : '500',
            transition: 'all 0.2s ease',
            borderBottom: isActive('/statistics') ? '3px solid white' : '3px solid transparent',
            marginBottom: isActive('/statistics') ? '-3px' : '0'
          }}
          onMouseEnter={(e) => {
            if (!isActive('/statistics')) {
              e.target.style.backgroundColor = 'rgba(255,255,255,0.1)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isActive('/statistics')) {
              e.target.style.backgroundColor = 'transparent';
            }
          }}
        >
          统计
        </Link>
        <Link 
          to="/advice" 
          style={{
            color: isActive('/advice') ? 'white' : 'rgba(255,255,255,0.8)',
            textDecoration: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            fontWeight: isActive('/advice') ? '600' : '500',
            transition: 'all 0.2s ease',
            borderBottom: isActive('/advice') ? '3px solid white' : '3px solid transparent',
            marginBottom: isActive('/advice') ? '-3px' : '0'
          }}
          onMouseEnter={(e) => {
            if (!isActive('/advice')) {
              e.target.style.backgroundColor = 'rgba(255,255,255,0.1)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isActive('/advice')) {
              e.target.style.backgroundColor = 'transparent';
            }
          }}
        >
          健身建议
        </Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        <span style={{ color: 'white', fontWeight: '500' }}>{user?.username}</span>
        <button 
          onClick={onLogout} 
          style={{
            backgroundColor: 'rgba(255,255,255,0.15)',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = 'rgba(255,255,255,0.25)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'rgba(255,255,255,0.15)';
          }}
        >
          退出
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
