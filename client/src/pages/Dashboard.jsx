import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { TrendingUp, ArrowUpRight, ArrowDownLeft, Plus } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [balance, setBalance] = useState(0);
  const [history, setHistory] = useState([]);
  const [trends, setTrends] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const balRes = await axios.get('http://localhost:5000/api/payments/balance');
        const histRes = await axios.get('http://localhost:5000/api/payments/history');
        const trendRes = await axios.get('http://localhost:5000/api/analytics/trends');
        
        setBalance(balRes.data.balance);
        setHistory(histRes.data.slice(0, 5));
        setTrends(trendRes.data);
      } catch (err) {
        console.error('Error fetching data', err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="main-content">
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem' }}>Welcome back!</h1>
        <p style={{ color: 'var(--text-muted)' }}>Here's what's happening with your wallet today.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
        {/* Balance Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass glass-card"
          style={{ background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(14, 165, 233, 0.2))' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Total Balance</span>
            <TrendingUp size={24} color="var(--success)" />
          </div>
          <h2 style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>₹{parseFloat(balance).toLocaleString('en-IN')}</h2>
          <p style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <TrendingUp size={16} /> +2.5% from last month
          </p>
        </motion.div>

        {/* Analytics Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass glass-card"
          style={{ gridColumn: 'span 2', minHeight: '300px' }}
        >
          <h3 style={{ marginBottom: '1.5rem' }}>Spending Trends (Last 7 Days)</h3>
          <div style={{ height: '200px', width: '100%' }}>
            <ResponsiveContainer>
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#1e293b', border: '1px solid var(--glass-border)', borderRadius: '0.75rem' }}
                  itemStyle={{ color: 'white' }}
                />
                <Area type="monotone" dataKey="total" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
        {/* Recent Transactions */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="glass glass-card"
        >
          <h3 style={{ marginBottom: '1.5rem' }}>Recent Activity</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {history.length > 0 ? history.map((tx) => (
              <div key={tx.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', borderRadius: '1rem', background: 'rgba(255,255,255,0.02)' }}>
                <div style={{ 
                  padding: '0.75rem', 
                  borderRadius: '0.75rem', 
                  background: tx.type === 'deposit' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'
                }}>
                  {tx.type === 'deposit' ? <ArrowDownLeft color="var(--success)" /> : <ArrowUpRight color="var(--error)" />}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600 }}>{tx.description || tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}</p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(tx.created_at).toLocaleDateString()}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontWeight: 700, color: tx.type === 'deposit' ? 'var(--success)' : 'white' }}>
                    {tx.type === 'deposit' ? '+' : '-'} ₹{parseFloat(tx.amount).toLocaleString('en-IN')}
                  </p>
                  <span className={`status-badge status-${tx.status}`}>{tx.status}</span>
                </div>
              </div>
            )) : <p style={{ color: 'var(--text-muted)' }}>No recent activity.</p>}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="glass glass-card"
          >
            <h3 style={{ marginBottom: '1rem' }}>Quick Actions</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <button className="btn-primary" style={{ padding: '2rem', flexDirection: 'column' }}>
                <Plus size={32} />
                <span>Move Money</span>
              </button>
              <button className="btn-primary" style={{ padding: '2rem', flexDirection: 'column', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--glass-border)' }}>
                <ArrowDownLeft size={32} />
                <span>Top Up</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
