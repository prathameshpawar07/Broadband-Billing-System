import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Wifi, Zap, Star, ShieldCheck, Upload, Play, CheckCircle, Loader } from 'lucide-react';

const api = axios.create({ baseURL: 'http://localhost:8080/api' });

export default function Home() {
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [formData, setFormData] = useState({ username: '', mobilenumber: '', city: '' });
  const [filterSpeed, setFilterSpeed] = useState('All');
  const [pincode, setPincode] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/broadband/plans').then((res) => {
      setPlans(res.data);
    }).catch(err => {
      setPlans([
        { id: 1, planName: 'Basic Connect', speed: '100 Mbps', price: 699, validity: '30 Days', isPopular: false, isRecommended: false, type: 'Broadband' },
        { id: 2, planName: 'Standard Plus', speed: '200 Mbps', price: 999, validity: '30 Days', isPopular: true, isRecommended: false, type: 'Broadband' },
        { id: 3, planName: 'Premium Max', speed: '300 Mbps', price: 1499, validity: '30 Days', isPopular: false, isRecommended: true, type: 'Broadband' },
        { id: 4, planName: 'Ultra Gamer', speed: '500 Mbps', price: 1999, validity: '30 Days', isPopular: false, isRecommended: false, type: 'Broadband' },
        { id: 5, planName: 'OTT Add-on', speed: 'N/A', price: 299, validity: '30 Days', isPopular: true, isRecommended: false, type: 'OTT' }
      ]);
    }).finally(() => {
      setIsLoading(false);
    });
  }, []);

  const validateForm = () => {
    if (!formData.username.trim()) {
      toast.error("Please enter a username.");
      return false;
    }
    if (!formData.city.trim()) {
      toast.error("Please enter your city.");
      return false;
    }
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(formData.mobilenumber)) {
      toast.error("Please enter a valid 10-digit mobile number.");
      return false;
    }
    return true;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!selectedPlan) return toast.warning("Please select a plan first!");
    if (!validateForm()) return;

    try {
      await api.post('/auth/user/register', { 
         username: formData.username,
         mobilenumber: parseInt(formData.mobilenumber),
         city: formData.city,
         status: 'Active'
      });

      // Generate initial bill based on selected plan
      await api.post('/broadband/bills', {
        customerName: formData.username,
        customerMobile: formData.mobilenumber,
        customerAddress: formData.city || 'N/A',
        plan: { id: selectedPlan.id },
        planName: selectedPlan.planName,
        speed: selectedPlan.speed,
        price: selectedPlan.price,
        validity: selectedPlan.validity,
        status: 'UNPAID'
      });

      toast.success('Registration successful! Your bill has been generated. You can now log in.');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Mobile number might already be registered.');
    }
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', background: '#0a0a0a', justifyContent: 'center', alignItems: 'center', color: '#76b900' }}>
        <Loader size={60} className="spinner" style={{ animation: 'spin 1s linear infinite', marginBottom: '1rem' }} />
        <h2 style={{ letterSpacing: '2px' }}>LOADING NVIDIA FIBERNET...</h2>
        <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const filteredPlans = plans.filter(p => {
    if (filterSpeed === 'All') return true;
    if (filterSpeed === 'Addon') return p.type === 'OTT' || p.type === 'Speed';
    return p.speed.includes(filterSpeed);
  });

  const checkPincode = () => {
    if (pincode.length === 6) {
      toast.success("Great news! Nvidia Fibernet is available in your area.");
    } else {
      toast.error("Please enter a valid 6-digit pincode.");
    }
  };

  const faqs = [
    { q: "How long does installation take?", a: "Installation is typically completed within 24-48 hours after KYC verification." },
    { q: "Is the router free?", a: "Yes! A high-speed dual-band Wi-Fi router is provided for free with all Broadband plans." },
    { q: "Are there any data caps?", a: "No, all our broadband plans offer truly unlimited data with no fair usage policy (FUP) limits." },
  ];

  return (
    <div style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', color: '#fff' }}>
      
      {/* Navbar */}
      <nav style={{ padding: '1.5rem 3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 50, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
          <Wifi size={32} color="#76b900" />
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0, letterSpacing: '1px' }}>NVIDIA FIBERNET</h1>
        </div>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <a href="#plans" style={{ color: '#fff', textDecoration: 'none', fontWeight: '500' }}>Broadband Plans</a>
          <a href="#register" style={{ color: '#fff', textDecoration: 'none', fontWeight: '500' }}>Get Connection</a>
          <button className="btn-primary" onClick={() => navigate('/login')} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
             Sign In
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <header style={{ padding: '6rem 3rem', textAlign: 'center', background: 'radial-gradient(circle at center, rgba(118,185,0,0.15) 0%, transparent 60%)' }}>
        <div style={{ display: 'inline-block', padding: '0.5rem 1rem', background: 'rgba(118,185,0,0.1)', border: '1px solid #76b900', borderRadius: '30px', color: '#76b900', fontWeight: 'bold', marginBottom: '1.5rem' }}>
          <Zap size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '5px' }} />
          India's Fastest Growing Broadband Network
        </div>
        <h1 style={{ fontSize: '4.5rem', fontWeight: '800', lineHeight: '1.1', marginBottom: '1.5rem' }}>
          Experience the Future of <br/><span style={{ color: '#76b900' }}>Seamless Connectivity.</span>
        </h1>
        <p style={{ fontSize: '1.2rem', color: '#ccc', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
          Uninterrupted streaming, lag-free gaming, and ultra-fast downloads. Get the ultimate internet experience starting at just ₹699/month.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <a href="#plans" className="btn-primary" style={{ textDecoration: 'none', padding: '1rem 2rem', fontSize: '1.1rem' }}>View Plans</a>
          <a href="#register" className="btn-secondary" style={{ textDecoration: 'none', padding: '1rem 2rem', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}><Play size={18}/> Watch Demo</a>
        </div>
        <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'center', gap: '0.5rem', alignItems: 'center' }}>
          <input type="text" placeholder="Enter 6-digit Pincode..." className="input-field" style={{ width: '200px', margin: 0, padding: '0.8rem' }} value={pincode} onChange={e => setPincode(e.target.value)} />
          <button className="btn-secondary" onClick={checkPincode} style={{ padding: '0.8rem 1.5rem' }}>Check Coverage</button>
        </div>
      </header>

      {/* Plans Section */}
      <section id="plans" style={{ padding: '4rem 3rem', maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Choose Your Perfect Plan</h2>
          
          {/* Filters */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem' }}>
            {['All', '100', '200', '300', '500', 'Addon'].map(spd => (
              <button 
                key={spd}
                style={{
                  padding: '0.6rem 1.5rem',
                  borderRadius: '30px',
                  border: filterSpeed === spd ? '1px solid #76b900' : '1px solid rgba(255,255,255,0.2)',
                  background: filterSpeed === spd ? 'rgba(118,185,0,0.1)' : 'transparent',
                  color: filterSpeed === spd ? '#76b900' : '#fff',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
                onClick={() => setFilterSpeed(spd)}
              >
                {spd === 'All' ? 'All Plans' : (spd === 'Addon' ? 'Add-ons' : `${spd} Mbps`)}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
          {filteredPlans.map(plan => (
            <div 
              key={plan.id} 
              className="glass-panel"
              style={{ 
                position: 'relative', 
                border: selectedPlan?.id === plan.id ? '2px solid #76b900' : '1px solid rgba(255,255,255,0.1)',
                transform: selectedPlan?.id === plan.id ? 'translateY(-10px)' : 'none',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column'
              }}
              onClick={() => setSelectedPlan(plan)}
            >
              {/* Badges */}
              {plan.isPopular && (
                <div style={{ position: 'absolute', top: '-15px', right: '20px', background: 'linear-gradient(90deg, #ff8a00, #e52e71)', padding: '5px 15px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                  🔥 Popular
                </div>
              )}
              {plan.isRecommended && (
                <div style={{ position: 'absolute', top: '-15px', right: '20px', background: '#76b900', padding: '5px 15px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                  ⭐ Recommended
                </div>
              )}

              <div style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.5rem', color: '#fff' }}>{plan.planName}</h3>
                <p style={{ color: '#aaa', fontSize: '0.9rem' }}>{plan.type}</p>
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <span style={{ fontSize: '3rem', fontWeight: 'bold', color: '#76b900' }}>₹{plan.price}</span>
                <span style={{ color: '#aaa' }}> / month</span>
              </div>

              <div style={{ flex: 1 }}>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><CheckCircle size={18} color="#76b900" /> <strong>{plan.speed}</strong> High-Speed Internet</li>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><CheckCircle size={18} color="#76b900" /> Truly Unlimited Data</li>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><CheckCircle size={18} color="#76b900" /> {plan.validity} Validity</li>
                  {plan.type === 'Broadband' && <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><CheckCircle size={18} color="#76b900" /> Free Router Included</li>}
                </ul>
              </div>

              <button 
                className={selectedPlan?.id === plan.id ? "btn-primary" : "btn-secondary"} 
                style={{ width: '100%', marginTop: '2rem' }}
              >
                {selectedPlan?.id === plan.id ? 'Selected' : 'Select Plan'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section style={{ padding: '4rem 3rem', maxWidth: '900px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '2rem', textAlign: 'center' }}>Frequently Asked Questions</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {faqs.map((faq, idx) => (
            <div key={idx} className="glass-panel" style={{ padding: '1.5rem', transition: 'all 0.3s ease' }}>
              <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#76b900' }}>{faq.q}</h4>
              <p style={{ margin: '0.5rem 0 0 0', color: '#ccc', lineHeight: '1.5' }}>{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Registration Section */}
      <section id="register" style={{ padding: '4rem 3rem', background: 'rgba(255,255,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="glass-panel" style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
          
          <div style={{ flex: '1 1 300px' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Get Your Connection</h2>
            <p style={{ color: '#ccc', marginBottom: '2rem' }}>Fill out your details to sign up. Our installation team will reach out within 24 hours.</p>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '1rem' }}>
              <div style={{ background: 'rgba(118,185,0,0.2)', padding: '10px', borderRadius: '50%' }}><Star size={24} color="#76b900" /></div>
              <div><h4 style={{ margin: 0 }}>Selected Plan</h4><p style={{ color: '#76b900', margin: 0, fontWeight: 'bold' }}>{selectedPlan ? selectedPlan.planName : 'None Selected'}</p></div>
            </div>
          </div>

          <div style={{ flex: '1 1 400px' }}>
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <input 
                className="input-field" 
                type="text" 
                placeholder="Full Name" 
                value={formData.username}
                onChange={e => setFormData({...formData, username: e.target.value})}
                style={{ margin: 0 }}
              />
              <div style={{ display: 'flex', gap: '1rem' }}>
                <input 
                  className="input-field" 
                  type="tel" 
                  placeholder="Mobile Number" 
                  value={formData.mobilenumber}
                  onChange={e => setFormData({...formData, mobilenumber: e.target.value})}
                  style={{ margin: 0, flex: 1 }}
                />
                <input 
                  className="input-field" 
                  type="text" 
                  placeholder="City" 
                  value={formData.city}
                  onChange={e => setFormData({...formData, city: e.target.value})}
                  style={{ margin: 0, flex: 1 }}
                />
              </div>

              <button className="btn-primary" type="submit" style={{ padding: '1rem', fontSize: '1.1rem' }}>
                Submit Application
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '3rem', textAlign: 'center', background: '#050505', color: '#666' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
          <Wifi size={24} color="#666" />
          <h2 style={{ fontSize: '1.2rem', margin: 0 }}>NVIDIA FIBERNET</h2>
        </div>
        <p style={{ marginBottom: '1rem' }}>© 2026 Nvidia Fibernet Communications Ltd. All rights reserved.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', fontSize: '0.9rem' }}>
          <span>Support: support@nvidiafibernet.com</span>
          <span>Toll Free: 1800-123-4567</span>
          <a href="#" style={{ color: '#666', textDecoration: 'none' }}>Privacy Policy</a>
          <a href="#" style={{ color: '#666', textDecoration: 'none' }}>Terms of Service</a>
        </div>
      </footer>

    </div>
  );
}
