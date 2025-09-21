import React from 'react'
import { useAuth } from '../contexts/AuthContext'
import './Header.css'

const Header = () => {
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('로그아웃 실패:', error)
      alert('로그아웃에 실패했습니다.')
    }
  }

  return (
    <header className="app-header">
      <div className="header-content">
        <div className="header-left">
          <h1>🎓 2025 에듀테크 코리아 페어 후기</h1>
          <p>여러분의 소중한 경험을 공유해주세요!</p>
        </div>
        
        <div className="header-right">
          <div className="user-info">
            <img 
              src={user.photoURL} 
              alt="프로필" 
              className="user-avatar"
            />
            <span className="user-name">{user.displayName}</span>
          </div>
          <button 
            className="logout-btn"
            onClick={handleLogout}
            title="로그아웃"
          >
            로그아웃
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
