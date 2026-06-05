import React, { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Shield, CheckCircle } from 'lucide-react';

const Settings = () => {
  const [qrCode, setQrCode] = useState(null);
  const [token, setToken] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [message, setMessage] = useState('');

  const handleSetup2FA = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/setup-2fa');
      setQrCode(res.data.qrCode);
    } catch (err) {
      console.error('Error setting up 2FA', err);
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/auth/verify-2fa', { token });
      setIsVerified(true);
      setQrCode(null);
      setMessage('2FA successfully enabled!');
    } catch (err) {
      setMessage('Invalid token. Please try again.');
    }
  };

  return (
    <div className="main-content">
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem' }}>Security Settings</h1>
        <p style={{ color: 'var(--text-muted)' }}>Protect your account with two-factor authentication.</p>
      </header>

      <div style={{ maxWidth: '600px' }}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass glass-card"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ padding: '0.75rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '0.75rem', color: 'var(--primary)' }}>
              <Shield size={24} />
            </div>
            <div>
              <h3 style={{ marginBottom: '0.25rem' }}>Two-Factor Authentication</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Add an extra layer of security to your transactions.</p>
            </div>
          </div>

          {!qrCode && !isVerified && (
            <button onClick={handleSetup2FA} className="btn-primary">Enable 2FA</button>
          )}

          {qrCode && (
            <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '1rem' }}>
              <p style={{ marginBottom: '1rem', fontWeight: 600 }}>Scan this QR code with Google Authenticator</p>
              <img src={qrCode} alt="2FA QR Code" style={{ borderRadius: '0.5rem', marginBottom: '1.5rem', border: '8px solid white' }} />
              
              <form onSubmit={handleVerify2FA} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Enter 6-digit code" 
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  maxLength={6}
                />
                <button type="submit" className="btn-primary">Verify & Enable</button>
              </form>
            </div>
          )}

          {message && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: isVerified ? 'var(--success)' : 'var(--error)', marginTop: '1rem' }}>
              {isVerified && <CheckCircle size={18} />}
              <span style={{ fontWeight: 600 }}>{message}</span>
            </div>
          )}

          {isVerified && (
            <p style={{ color: 'var(--success)', fontWeight: 600 }}>2FA is currently active on your account.</p>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Settings;
