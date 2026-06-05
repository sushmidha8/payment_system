import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Send, History, Settings, LogOut, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: Home },
    { name: 'Transfer', path: '/transfer', icon: Send },
    { name: 'History', path: '/history', icon: History },
    { name: 'Security', path: '/settings', icon: Settings },
  ];

  return (
    <div className="sidebar glass">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
        <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '0.5rem' }}>
          <Wallet size={24} color="white" />
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Vortex</h2>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '1rem',
              borderRadius: '1rem',
              textDecoration: 'none',
              color: isActive ? 'white' : 'var(--text-muted)',
              background: isActive ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
              transition: 'all 0.3s ease',
            })}
          >
            <item.icon size={20} />
            <span style={{ fontWeight: 600 }}>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <button 
        onClick={logout}
        className="btn-primary" 
        style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', width: '100%', justifyContent: 'flex-start' }}
      >
        <LogOut size={20} />
        <span style={{ fontWeight: 600 }}>Logout</span>
      </button>
    </div>
  );
};

export default Sidebar;
