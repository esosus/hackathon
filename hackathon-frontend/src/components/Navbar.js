import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          Hackathon Platform
        </Link>
        
        <ul className="navbar-nav">
          <li>
            <Link to="/" className="nav-link">
              Хакатоны
            </Link>
          </li>
          
          {isAuthenticated && (
            <>
              <li>
                <Link to="/teams" className="nav-link">
                  Команды
                </Link>
              </li>
              <li>
                <span className="nav-link" style={{ cursor: 'default' }}>
                  {user?.firstName} {user?.lastName}
                </span>
              </li>
              <li>
                <button onClick={handleLogout} className="btn btn-secondary">
                  Выйти
                </button>
              </li>
            </>
          )}
          
          {!isAuthenticated && (
            <>
              <li>
                <Link to="/login" className="nav-link">
                  Войти
                </Link>
              </li>
              <li>
                <Link to="/signup" className="btn btn-primary">
                  Регистрация
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;