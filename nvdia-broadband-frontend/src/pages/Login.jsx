import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Wifi, User, Lock, Phone, ShieldCheck, Mail } from 'lucide-react';

const api = axios.create({ baseURL: 'http://localhost:8080/api' });

export default function Login() {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [creds, setCreds] = useState({ username: '', password: '', mobilenumber: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgotPwd, setShowForgotPwd] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    // Check Remember Me
    const savedPhone = localStorage.getItem('remembered_mobile');
    if(savedPhone) {
      setCreds(prev => ({ ...prev, mobilenumber: savedPhone }));
      setRememberMe(true);
    }
  }, []);

  const validateForm = () => {
    if (!creds.username.trim()) {
      toast.error("Username is required.");
      return false;
    }
    if (isAdminMode && !creds.password.trim()) {
      toast.error("Password is required for Admin.");
      return false;
    }
    if (!isAdminMode) {
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(creds.mobilenumber)) {
        toast.error("Please enter a valid 10-digit mobile number.");
        return false;
      }
    }
    return true;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (isAdminMode) {
        const res = await api.post('/auth/admin/login', { username: creds.username, password: creds.password });
        localStorage.setItem('user', JSON.stringify({ role: 'ADMIN', ...res.data }));
        toast.success("Admin login successful!");
        navigate('/admin');
      } else {
        const res = await api.post('/auth/user/login', { username: creds.username, mobilenumber: creds.mobilenumber });
        localStorage.setItem('user', JSON.stringify({ role: 'USER', ...res.data.user }));
        
        if (rememberMe) {
          localStorage.setItem('remembered_mobile', creds.mobilenumber);
        } else {
          localStorage.removeItem('remembered_mobile');
        }

        toast.success(`Welcome back, ${res.data.user.username}!`);
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error("Invalid Credentials! Please check your details.");
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    toast.info("An OTP has been sent to your registered mobile/email.");
    setShowForgotPwd(false);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0a0a0a' }}>
      
      {/* Left Branding Side */}
      <div style={{
        flex: 1,
        background: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '3rem',
        color: '#fff',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Background decorative elements */}
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', opacity: 0.05 }}><Wifi size={500} /></div>
        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', opacity: 0.05 }}><ShieldCheck size={400} /></div>
        
        <div style={{ zIndex: 1, textAlign: 'center' }}>
          <Wifi size={80} color="#76b900" style={{ marginBottom: '1rem' }} />
          <h1 style={{ fontSize: '3.5rem', fontWeight: 'bold', letterSpacing: '2px', marginBottom: '1rem' }}>
            NVIDIA FIBERNET
          </h1>
          <p style={{ fontSize: '1.2rem', color: '#ccc', maxWidth: '400px', lineHeight: '1.6' }}>
            Enterprise-grade connectivity solutions. Log in to manage your high-speed broadband account and support tickets.
          </p>
        </div>
      </div>

      {/* Right Login Side */}
      <div style={{
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '2rem',
        backgroundColor: '#121212'
      }}>
        
        <div className="glass-panel" style={{ width: '100%', maxWidth: '450px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ color: '#fff', fontSize: '2rem', fontWeight: '600' }}>
              Welcome Back
            </h2>
            <p style={{ color: '#aaa', marginTop: '0.5rem' }}>Please enter your details to sign in</p>
          </div>

          {/* Toggle Pills */}
          <div style={{ display: 'flex', background: 'rgba(0,0,0,0.3)', borderRadius: '30px', padding: '0.3rem', marginBottom: '2rem' }}>
            <button 
              style={{
                flex: 1, padding: '0.8rem', borderRadius: '30px', border: 'none', cursor: 'pointer',
                fontWeight: '600', transition: 'all 0.3s ease',
                background: !isAdminMode ? '#76b900' : 'transparent',
                color: !isAdminMode ? '#fff' : '#aaa'
              }}
              onClick={() => { setIsAdminMode(false); setShowForgotPwd(false); }}
            >
              Customer
            </button>
            <button 
              style={{
                flex: 1, padding: '0.8rem', borderRadius: '30px', border: 'none', cursor: 'pointer',
                fontWeight: '600', transition: 'all 0.3s ease',
                background: isAdminMode ? '#76b900' : 'transparent',
                color: isAdminMode ? '#fff' : '#aaa'
              }}
              onClick={() => { setIsAdminMode(true); setShowForgotPwd(false); }}
            >
              Administrator
            </button>
          </div>

          {!showForgotPwd ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              
              <div style={{ position: 'relative' }}>
                <User size={20} color="#aaa" style={{ position: 'absolute', top: '50%', left: '15px', transform: 'translateY(-50%)' }} />
                <input 
                  type="text" 
                  placeholder="Username or Email ID" 
                  value={creds.username}
                  onChange={e => setCreds({...creds, username: e.target.value})}
                  style={{ width: '100%', padding: '1rem 1rem 1rem 45px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff', outline: 'none' }}
                />
              </div>

              {isAdminMode ? (
                <div style={{ position: 'relative' }}>
                  <Lock size={20} color="#aaa" style={{ position: 'absolute', top: '50%', left: '15px', transform: 'translateY(-50%)' }} />
                  <input 
                    type="password" 
                    placeholder="Admin Password" 
                    value={creds.password}
                    onChange={e => setCreds({...creds, password: e.target.value})}
                    style={{ width: '100%', padding: '1rem 1rem 1rem 45px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff', outline: 'none' }}
                  />
                </div>
              ) : (
                <div style={{ position: 'relative' }}>
                  <Phone size={20} color="#aaa" style={{ position: 'absolute', top: '50%', left: '15px', transform: 'translateY(-50%)' }} />
                  <input 
                    type="tel" 
                    placeholder="10-Digit Registered Mobile Number" 
                    value={creds.mobilenumber}
                    onChange={e => setCreds({...creds, mobilenumber: e.target.value})}
                    style={{ width: '100%', padding: '1rem 1rem 1rem 45px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff', outline: 'none' }}
                  />
                </div>
              )}

              {/* Extra options row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ccc', cursor: 'pointer' }}>
                  <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} style={{ accentColor: '#76b900' }} />
                  Remember Me
                </label>
                <span style={{ color: '#76b900', cursor: 'pointer' }} onClick={() => setShowForgotPwd(true)}>
                  Forgot Password?
                </span>
              </div>
              
              <button className="btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', marginTop: '0.5rem' }} type="submit">
                Sign In
              </button>
            </form>
          ) : (
            // Forgot Password Form
            <form onSubmit={handleForgotPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <p style={{ color: '#ccc', textAlign: 'center', marginBottom: '1rem' }}>Enter your registered email to receive an OTP.</p>
              <div style={{ position: 'relative' }}>
                <Mail size={20} color="#aaa" style={{ position: 'absolute', top: '50%', left: '15px', transform: 'translateY(-50%)' }} />
                <input 
                  type="email" 
                  placeholder="Registered Email Address" 
                  required
                  style={{ width: '100%', padding: '1rem 1rem 1rem 45px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff', outline: 'none' }}
                />
              </div>
              <button className="btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }} type="submit">
                Send OTP
              </button>
              <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                <span style={{ color: '#aaa', cursor: 'pointer' }} onClick={() => setShowForgotPwd(false)}>
                  Back to Login
                </span>
              </div>
            </form>
          )}

          <div style={{ textAlign: 'center', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <p style={{ color: '#ccc' }}>
              New to Nvidia Fibernet? <span style={{ color: '#76b900', fontWeight: 'bold', cursor: 'pointer' }} onClick={() => navigate('/')}>Register Here</span>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
