import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  LayoutDashboard,
  Receipt,
  Headset,
  User,
  LogOut,
  Download,
  CreditCard,
  Wifi,
  AlertCircle,
  Activity,
  Bell,
  Smartphone,
  ShieldCheck,
  Loader,
  Gauge,
  Zap,
  RefreshCw,
  ArrowDown,
  ArrowUp
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const api = axios.create({ baseURL: 'http://localhost:8080/api' });

export default function UserDashboard() {
  const [bills, setBills] = useState([]);
  const [requests, setRequests] = useState([]);
  const [usageData, setUsageData] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [availablePlans, setAvailablePlans] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [showNotifications, setShowNotifications] = useState(false);
  const [srForm, setSrForm] = useState({ issueType: '', description: '' });
  const [profileForm, setProfileForm] = useState({ mobilenumber: '', city: '', address: '', email: '' });

  // Payment Gateway States
  const [paymentMethod, setPaymentMethod] = useState('CARD');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [upiId, setUpiId] = useState('');
  
  // Speed Test States
  const [isTestingSpeed, setIsTestingSpeed] = useState(false);
  const [speedResults, setSpeedResults] = useState(null);

  // Global Loading State
  const [isLoading, setIsLoading] = useState(true);
  const [isTabLoading, setIsTabLoading] = useState(false);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    if (!user || user.role !== 'USER') {
      navigate('/login');
      return;
    }
    setProfileForm({
      mobilenumber: user.mobilenumber || '',
      city: user.city || '',
      address: user.address || '',
      email: user.email || ''
    });
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    try {
      const [billsRes, reqsRes, usageRes, announcementsRes, plansRes] = await Promise.all([
        api.get(`/broadband/bills/${user.mobilenumber}`).catch(() => ({ data: [] })),
        api.get(`/requests/${user.mobilenumber}`).catch(() => ({ data: [] })),
        api.get(`/data-usage/${user.mobilenumber}`).catch(() => ({ data: [] })),
        api.get(`/announcements`).catch(() => ({ data: [] })),
        api.get(`/broadband/plans`).catch(() => ({ data: [] }))
      ]);
      setBills(billsRes.data);
      setRequests(reqsRes.data);
      setUsageData(usageRes.data);
      setAnnouncements(announcementsRes.data);
      setAvailablePlans(plansRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!selectedBill) return toast.error("Select a bill to pay");

    if (paymentMethod === 'CARD') {
      if (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvv || !cardDetails.name) {
        return toast.warning("Please fill all card details");
      }
      if (cardDetails.number.length < 16) return toast.warning("Card number must be 16 digits");
      if (cardDetails.cvv.length < 3) return toast.warning("CVV must be 3 digits");
      if (!cardDetails.expiry.match(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/)) return toast.warning("Invalid expiry date format (MM/YY)");
    } else {
      if (!upiId) return toast.warning("Please enter your UPI ID");
      if (!upiId.includes('@')) return toast.warning("Invalid UPI ID format");
    }

    setIsProcessing(true);

    // Simulate payment gateway delay
    setTimeout(async () => {
      try {
        await api.put(`/broadband/bills/${selectedBill.id}/pay`);
        toast.success(`Payment successful for plan ${selectedBill.planName}`);
        setBills(bills.map(b => b.id === selectedBill.id ? { ...b, status: 'PAID' } : b));
        setSelectedBill(null);
        setIsProcessing(false);
        setCardDetails({ number: '', expiry: '', cvv: '', name: '' });
        setUpiId('');
      } catch (err) {
        toast.error("Payment processing failed.");
        setIsProcessing(false);
      }
    }, 2500);
  };

  const handleDownloadInvoice = async (billId) => {
    try {
      const response = await api.get(`/broadband/bills/${billId}/pdf`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${billId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      toast.info("Invoice downloaded successfully.");
    } catch (error) {
      toast.error("Failed to download invoice.");
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!srForm.issueType || !srForm.description) return toast.warning("Fill all details");
    if (srForm.description.length < 10) return toast.warning("Description must be at least 10 characters");
    try {
      await api.post('/requests', {
        userMobile: user.mobilenumber.toString(),
        issueType: srForm.issueType,
        description: srForm.description
      });
      toast.success('Service request created successfully!');
      setSrForm({ issueType: '', description: '' });
      fetchData();
    } catch (err) {
      toast.error('Failed to submit request');
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!profileForm.mobilenumber || !profileForm.city || !profileForm.address || !profileForm.email) {
      return toast.warning("Please fill all profile fields");
    }
    if (profileForm.mobilenumber.toString().length !== 10) {
      return toast.warning("Mobile number must be 10 digits");
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(profileForm.email)) {
      return toast.warning("Invalid email format");
    }
    try {
      await api.put(`/auth/users/${user.id}`, profileForm);
      toast.success("Profile updated successfully!");
      // Update local storage
      const updatedUser = { ...user, ...profileForm };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (err) {
      toast.error("Failed to update profile.");
    }
  };

  const pendingBills = bills.filter(b => b.status === 'PENDING' || b.status === 'OVERDUE');
  
  const now = new Date();
  
  // Find current active plan
  const currentPlan = bills.find(b => 
    b.status === 'PAID' && 
    b.validFrom && b.validTo && 
    new Date(b.validFrom) <= now && 
    new Date(b.validTo) >= now
  ) || (bills.length > 0 ? bills[bills.length - 1] : null);

  // Find upcoming queued plans
  const upcomingPlans = bills.filter(b => 
    b.status === 'PAID' && 
    b.validFrom && 
    new Date(b.validFrom) > now
  ).sort((a, b) => new Date(a.validFrom) - new Date(b.validFrom));

  const handlePurchasePlan = async (plan) => {
    try {
      await api.post('/broadband/bills', {
        customerName: user.username,
        customerMobile: user.mobilenumber.toString(),
        customerAddress: user.city || 'N/A',
        plan: { id: plan.id }
      });
      toast.success('Bill generated! Please complete the payment.');
      setShowPlanModal(false);
      fetchData();
      setActiveTab('My Bills');
    } catch (err) {
      toast.error('Failed to generate bill for the selected plan.');
    }
  };

  const handleTabChange = (tabName) => {
    if (tabName !== activeTab) {
      setIsTabLoading(true);
      setActiveTab(tabName);
      setTimeout(() => setIsTabLoading(false), 400);
    }
  };

  const NavItem = ({ icon: Icon, label, tabName }) => (
    <div
      className={`nav-item ${activeTab === tabName ? 'active' : ''}`}
      onClick={() => handleTabChange(tabName)}
      style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
    >
      <Icon size={20} />
      <span>{label}</span>
    </div>
  );

  const handleRunSpeedTest = () => {
    setIsTestingSpeed(true);
    setSpeedResults(null);
    
    // Simulate a network speed test
    setTimeout(() => {
      let baseSpeed = 100; // Default fallback
      if (currentPlan) {
        const match = currentPlan.speed.match(/(\d+)/);
        if (match) baseSpeed = parseInt(match[1]);
      }
      
      // Randomize slightly around the base speed
      const download = Math.floor(baseSpeed * (0.85 + Math.random() * 0.15));
      const upload = Math.floor(baseSpeed * (0.75 + Math.random() * 0.20));
      const ping = Math.floor(Math.random() * 15) + 5; // 5-20ms ping
      
      setSpeedResults({ download, upload, ping });
      setIsTestingSpeed(false);
    }, 4500);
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

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem', padding: '0 1rem' }}>
          <Wifi size={32} color="#76b900" />
          <h2 style={{ color: '#fff', fontSize: '1.5rem', margin: 0 }}>Fibernet</h2>
        </div>

        <NavItem icon={LayoutDashboard} label="Dashboard" tabName="Dashboard" />
        <NavItem icon={Receipt} label="My Bills" tabName="My Bills" />
        <NavItem icon={Gauge} label="Speed Test" tabName="Speed Test" />
        <NavItem icon={Headset} label="Support" tabName="Support" />
        <NavItem icon={User} label="Profile Settings" tabName="Profile Settings" />

        <div style={{ flex: 1 }}></div>
        <div
          className="nav-item"
          onClick={() => {
            localStorage.removeItem('user');
            navigate('/login');
          }}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ff4d4d' }}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="content-area" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

        {/* Topbar Welcome */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ color: '#fff', fontSize: '2rem', margin: 0 }}>Welcome, {user.username}!</h1>
            <p style={{ color: '#aaa', margin: '5px 0 0 0' }}>Manage your broadband account</p>
          </div>
          
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            {pendingBills.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255, 77, 77, 0.1)', padding: '0.5rem 1rem', borderRadius: '20px', color: '#ff4d4d' }}>
                <AlertCircle size={20} />
                <span style={{ fontWeight: 'bold' }}>You have {pendingBills.length} pending bill(s)</span>
              </div>
            )}

            <div style={{ position: 'relative' }}>
              <div style={{ cursor: 'pointer', position: 'relative' }} onClick={() => setShowNotifications(!showNotifications)}>
                <Bell size={24} color="#ccc" />
                {announcements.length > 0 && (
                  <div style={{ position: 'absolute', top: '-5px', right: '-5px', background: '#ff4d4d', color: '#fff', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '0.7rem', fontWeight: 'bold' }}>
                    {announcements.length}
                  </div>
                )}
              </div>
              {showNotifications && (
                <div className="glass-panel" style={{ position: 'absolute', top: '40px', right: 0, width: '350px', padding: '1rem', zIndex: 100, maxHeight: '400px', overflowY: 'auto' }}>
                  <h4 style={{ margin: '0 0 1rem 0', color: '#fff' }}>Announcements</h4>
                  {announcements.length === 0 ? (
                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#aaa' }}>No new announcements.</p>
                  ) : (
                    announcements.map((a) => (
                      <div key={a.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.8rem', marginBottom: '0.8rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                          <strong style={{ color: a.type === 'WARNING' ? '#ff4d4d' : (a.type === 'PROMO' ? '#f39c12' : '#76b900') }}>{a.title}</strong>
                          <span style={{ fontSize: '0.7rem', color: '#aaa' }}>{a.type}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#ccc' }}>{a.message}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {isTabLoading && (
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10,10,10,0.6)', zIndex: 50, display: 'flex', justifyContent: 'center', alignItems: 'center', borderRadius: '15px' }}>
            <Loader size={50} className="spinner" style={{ animation: 'spin 1s linear infinite', color: '#76b900' }} />
          </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === 'Dashboard' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

              {/* Current Plan Card */}
              <div className="glass-panel" style={{ position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '-20px', right: '-20px', opacity: 0.1 }}>
                  <Wifi size={150} />
                </div>
                <h3 style={{ color: '#ccc', marginBottom: '1rem', fontSize: '1rem' }}>CURRENT ACTIVE PLAN</h3>
                {currentPlan ? (
                  <>
                    <h2 style={{ fontSize: '2.5rem', color: '#76b900', marginBottom: '0.5rem' }}>{currentPlan.planName}</h2>
                    <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Speed: <strong>{currentPlan.speed}</strong></p>
                    {currentPlan.validFrom && currentPlan.validTo ? (
                      <div style={{ marginBottom: '1rem', fontSize: '0.9rem', color: '#aaa' }}>
                        <p style={{ margin: '0 0 5px 0' }}>Valid From: <strong>{new Date(currentPlan.validFrom).toLocaleDateString()}</strong></p>
                        <p style={{ margin: 0 }}>Expires On: <strong style={{ color: '#ff4d4d' }}>{new Date(currentPlan.validTo).toLocaleDateString()}</strong></p>
                      </div>
                    ) : (
                      <p style={{ color: '#aaa', marginBottom: '1rem' }}>Validity: {currentPlan.validity} (Unactivated)</p>
                    )}
                    <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                      <button className="btn-primary" onClick={() => handleTabChange('My Bills')}>View Bills</button>
                      <button className="btn-secondary" onClick={() => setShowPlanModal(true)}>Renew / Upgrade</button>
                    </div>
                  </>
                ) : (
                  <>
                    <p style={{ marginBottom: '1rem' }}>No active plan found.</p>
                    <button className="btn-primary" onClick={() => setShowPlanModal(true)}>Purchase Plan</button>
                  </>
                )}
              </div>

              {/* Outstanding Balance Card */}
              <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h3 style={{ color: '#ccc', marginBottom: '1rem', fontSize: '1rem' }}>OUTSTANDING BALANCE</h3>
                <h2 style={{ fontSize: '3rem', color: pendingBills.length > 0 ? '#ff4d4d' : '#76b900' }}>
                  ₹{pendingBills.reduce((acc, bill) => acc + bill.price + (bill.lateFee || 0), 0)}
                </h2>
                <p style={{ color: '#aaa', marginTop: '0.5rem' }}>
                  {pendingBills.length > 0 ? 'Due for payment.' : 'All caught up!'}
                </p>
                {pendingBills.length > 0 && (
                  <button className="btn-secondary" style={{ marginTop: '1.5rem', alignSelf: 'flex-start' }} onClick={() => handleTabChange('My Bills')}>
                    Pay Now
                  </button>
                )}
              </div>
            </div>

            {upcomingPlans.length > 0 && (
              <div className="glass-panel">
                <h3 style={{ color: '#76b900', marginBottom: '1rem' }}>Upcoming (Queued) Plans</h3>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  {upcomingPlans.map(up => (
                    <div key={up.id} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '10px', minWidth: '250px' }}>
                      <h4 style={{ margin: '0 0 0.5rem 0', color: '#fff' }}>{up.planName} - {up.speed}</h4>
                      <p style={{ margin: '0 0 0.3rem 0', fontSize: '0.85rem', color: '#aaa' }}>Starts: <strong>{new Date(up.validFrom).toLocaleDateString()}</strong></p>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#aaa' }}>Ends: <strong>{new Date(up.validTo).toLocaleDateString()}</strong></p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Data Usage Chart */}
            <div className="glass-panel" style={{ height: '400px' }}>
              <h3 style={{ color: '#76b900', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Activity size={20} /> Data Usage (Last 7 Days)
              </h3>
              {usageData.length > 0 ? (
                <ResponsiveContainer width="100%" height="90%">
                  <BarChart data={usageData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="date" stroke="#aaa" />
                    <YAxis stroke="#aaa" label={{ value: 'Data (GB)', angle: -90, position: 'insideLeft', fill: '#aaa' }} />
                    <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#1b263b', border: 'none', borderRadius: '10px' }} />
                    <Bar dataKey="gbUsed" fill="#76b900" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>
                  No data usage available.
                </div>
              )}
            </div>

            {/* Purchase Plan Modal */}
            {showPlanModal && (
              <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '2rem' }}>
                <div className="glass-panel" style={{ width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ color: '#76b900', margin: 0 }}>Select a Plan</h2>
                    <button onClick={() => setShowPlanModal(false)} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                    {availablePlans.map(plan => (
                      <div key={plan.id} style={{ border: '1px solid rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: '10px', display: 'flex', flexDirection: 'column' }}>
                        <h3 style={{ color: '#fff', marginBottom: '0.5rem' }}>{plan.planName}</h3>
                        <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#76b900', margin: '0 0 1rem 0' }}>₹{plan.price}</p>
                        <p style={{ color: '#aaa', margin: '0 0 0.5rem 0' }}>Speed: {plan.speed}</p>
                        <p style={{ color: '#aaa', margin: '0 0 1.5rem 0' }}>Validity: {plan.validity}</p>
                        <button className="btn-primary" style={{ marginTop: 'auto' }} onClick={() => handlePurchasePlan(plan)}>
                          Purchase
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* My Bills Tab */}
        {activeTab === 'My Bills' && (
          <div style={{ display: 'flex', gap: '2rem' }}>
            <div className="glass-panel" style={{ flex: 1 }}>
              <h3 style={{ color: '#76b900', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Receipt size={20} /> Billing History
              </h3>
              {bills.length === 0 ? (
                <p style={{ color: '#ccc' }}>No bills generated yet.</p>
              ) : (
                <table className="glass-table">
                  <thead>
                    <tr>
                      <th>Plan</th>
                      <th>Date</th>
                      <th>Validity Period</th>
                      <th>Amount</th>
                      <th>Late Fee</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bills.map(bill => (
                      <tr key={bill.id}>
                        <td>{bill.planName}</td>
                        <td>{new Date(bill.billDate).toLocaleDateString()}</td>
                        <td style={{ fontSize: '0.85rem' }}>
                          {bill.validFrom && bill.validTo ? (
                            <>{new Date(bill.validFrom).toLocaleDateString()} - {new Date(bill.validTo).toLocaleDateString()}</>
                          ) : (
                            'Pending'
                          )}
                        </td>
                        <td>₹{bill.price}</td>
                        <td>₹{bill.lateFee || 0}</td>
                        <td style={{ color: bill.status === 'PAID' ? '#76b900' : (bill.status === 'OVERDUE' ? '#ff4d4d' : '#f39c12'), fontWeight: 'bold' }}>
                          {bill.status}
                        </td>
                        <td style={{ display: 'flex', gap: '10px' }}>
                          {bill.status !== 'PAID' && (
                            <button className="btn-secondary" style={{ padding: '0.4rem 1rem', display: 'flex', alignItems: 'center', gap: '5px' }} onClick={() => {
                              setSelectedBill(bill);
                            }}>
                              <CreditCard size={16} /> Pay
                            </button>
                          )}
                          <button className="btn-secondary" style={{ padding: '0.4rem 1rem', display: 'flex', alignItems: 'center', gap: '5px' }} onClick={() => handleDownloadInvoice(bill.id)}>
                            <Download size={16} /> PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Enhanced Payment Gateway Modal */}
            {selectedBill && (
              <div className="glass-panel" style={{ width: '450px', display: 'flex', flexDirection: 'column', gap: '1.5rem', height: 'fit-content' }}>
                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
                    <ShieldCheck size={28} color="#76b900" /> Secure Checkout
                  </h2>
                  <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#76b900' }}>₹{selectedBill.price + (selectedBill.lateFee || 0)}</span>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem' }}>
                  <button
                    onClick={() => setPaymentMethod('CARD')}
                    style={{ flex: 1, padding: '0.8rem', borderRadius: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', cursor: 'pointer', border: paymentMethod === 'CARD' ? '2px solid #76b900' : '1px solid rgba(255,255,255,0.2)', background: paymentMethod === 'CARD' ? 'rgba(118,185,0,0.1)' : 'transparent', color: '#fff', fontWeight: 'bold', transition: 'all 0.3s ease' }}
                  >
                    <CreditCard size={18} /> Credit / Debit Card
                  </button>
                  <button
                    onClick={() => setPaymentMethod('UPI')}
                    style={{ flex: 1, padding: '0.8rem', borderRadius: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', cursor: 'pointer', border: paymentMethod === 'UPI' ? '2px solid #76b900' : '1px solid rgba(255,255,255,0.2)', background: paymentMethod === 'UPI' ? 'rgba(118,185,0,0.1)' : 'transparent', color: '#fff', fontWeight: 'bold', transition: 'all 0.3s ease' }}
                  >
                    <Smartphone size={18} /> UPI / Wallets
                  </button>
                </div>

                <form onSubmit={handlePay} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                  {paymentMethod === 'CARD' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div>
                        <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.3rem', display: 'block' }}>Name on Card</label>
                        <input className="input-field" type="text" placeholder="abc pqr" value={cardDetails.name} onChange={e => setCardDetails({ ...cardDetails, name: e.target.value })} style={{ margin: 0 }} disabled={isProcessing} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.3rem', display: 'block' }}>Card Number</label>
                        <div style={{ position: 'relative' }}>
                          <CreditCard size={18} color="#aaa" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                          <input className="input-field" type="text" placeholder="XXXX XXXX XXXX XXXX" maxLength="16" value={cardDetails.number} onChange={e => setCardDetails({ ...cardDetails, number: e.target.value.replace(/\D/g, '') })} style={{ margin: 0, paddingLeft: '35px', letterSpacing: '2px' }} disabled={isProcessing} />
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem' }}>
                        <div style={{ flex: 1 }}>
                          <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.3rem', display: 'block' }}>Expiry Date</label>
                          <input className="input-field" type="text" placeholder="MM/YY" maxLength="5" value={cardDetails.expiry} onChange={e => setCardDetails({ ...cardDetails, expiry: e.target.value })} style={{ margin: 0 }} disabled={isProcessing} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.3rem', display: 'block' }}>CVV</label>
                          <input className="input-field" type="password" placeholder="•••" maxLength="3" value={cardDetails.cvv} onChange={e => setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, '') })} style={{ margin: 0, letterSpacing: '3px' }} disabled={isProcessing} />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem 0' }}>
                      <label style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.3rem', display: 'block' }}>Enter UPI ID / VPA</label>
                      <input className="input-field" type="text" placeholder="username@upi" value={upiId} onChange={e => setUpiId(e.target.value)} style={{ margin: 0 }} disabled={isProcessing} />
                      <p style={{ fontSize: '0.8rem', color: '#aaa', textAlign: 'center', marginTop: '1rem' }}>You will receive a payment request on your UPI app.</p>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem', marginTop: '0.5rem', gap: '1rem' }}>
                    <button type="button" className="btn-secondary" onClick={() => !isProcessing && setSelectedBill(null)} disabled={isProcessing} style={{ flex: 1 }}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary" disabled={isProcessing} style={{ flex: 1.5, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                      {isProcessing ? (
                        <>
                          <Loader size={18} className="spinner" style={{ animation: 'spin 1s linear infinite' }} /> Processing...
                        </>
                      ) : (
                        <>Pay ₹{selectedBill.price + (selectedBill.lateFee || 0)}</>
                      )}
                    </button>
                  </div>
                </form>
                <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
              </div>
            )}
          </div>
        )}

        {/* Speed Test Tab */}
        {activeTab === 'Speed Test' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '2rem' }}>
            <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', textAlign: 'center', padding: '3rem', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: '-30px', left: '-30px', opacity: 0.05 }}>
                <Gauge size={200} />
              </div>
              
              <h2 style={{ color: '#76b900', marginBottom: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                <Gauge size={28} /> Network Diagnostic
              </h2>
              <p style={{ color: '#aaa', marginBottom: '2rem' }}>Test your current connection speed to the nearest Nvidia server.</p>
              
              {!isTestingSpeed && !speedResults && (
                <button 
                  onClick={handleRunSpeedTest} 
                  style={{ width: '150px', height: '150px', borderRadius: '50%', background: 'linear-gradient(135deg, #76b900 0%, #5a8c00 100%)', color: '#fff', fontSize: '1.5rem', fontWeight: 'bold', border: 'none', cursor: 'pointer', boxShadow: '0 0 30px rgba(118, 185, 0, 0.4)', transition: 'transform 0.2s ease', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', margin: '0 auto', gap: '10px' }}
                  onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                  onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <Zap size={32} />
                  GO
                </button>
              )}

              {isTestingSpeed && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', margin: '2rem 0' }}>
                  <div style={{ width: '120px', height: '120px', borderRadius: '50%', border: '4px solid rgba(118,185,0,0.2)', borderTop: '4px solid #76b900', animation: 'spin 1s linear infinite' }}></div>
                  <p style={{ color: '#76b900', fontSize: '1.2rem', fontWeight: 'bold' }}>Testing optimal server...</p>
                </div>
              )}

              {speedResults && (
                <div style={{ animation: 'fadeIn 0.5s ease-in' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '15px' }}>
                      <p style={{ margin: '0 0 10px 0', color: '#aaa', fontSize: '0.9rem' }}>Ping</p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#fff' }}>{speedResults.ping}</span>
                        <span style={{ color: '#aaa' }}>ms</span>
                      </div>
                    </div>
                    <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '15px', borderBottom: '3px solid #76b900' }}>
                      <p style={{ margin: '0 0 10px 0', color: '#aaa', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}><ArrowDown size={14} color="#76b900" /> Download</p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#76b900' }}>{speedResults.download}</span>
                        <span style={{ color: '#aaa' }}>Mbps</span>
                      </div>
                    </div>
                    <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '15px', borderBottom: '3px solid #f39c12' }}>
                      <p style={{ margin: '0 0 10px 0', color: '#aaa', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}><ArrowUp size={14} color="#f39c12" /> Upload</p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#f39c12' }}>{speedResults.upload}</span>
                        <span style={{ color: '#aaa' }}>Mbps</span>
                      </div>
                    </div>
                  </div>
                  <button className="btn-secondary" onClick={handleRunSpeedTest} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', margin: '0 auto' }}>
                    <RefreshCw size={18} /> Test Again
                  </button>
                </div>
              )}
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', color: '#aaa', fontSize: '0.85rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><ShieldCheck size={16} color="#76b900" /> Secure Connection</span>
              <span>|</span>
              <span>Server: Nvidia BLR-01</span>
              <span>|</span>
              <span>Client IP: 192.168.x.x</span>
            </div>
            <style>{`
              @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            `}</style>
          </div>
        )}

        {/* Support Tab */}
        {activeTab === 'Support' && (
          <div style={{ display: 'flex', gap: '2rem' }}>
            <div className="glass-panel" style={{ flex: 1 }}>
              <h3 style={{ color: '#76b900', marginBottom: '1rem' }}>My Support Tickets</h3>
              {requests.length === 0 ? <p>No tickets raised previously.</p> : (
                <table className="glass-table">
                  <thead>
                    <tr>
                      <th>Ticket ID</th>
                      <th>Issue Type</th>
                      <th>Description</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map(r => (
                      <tr key={r.id}>
                        <td>TKT-{r.id}</td>
                        <td>{r.issueType}</td>
                        <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.description}</td>
                        <td>
                          <span style={{
                            padding: '0.2rem 0.8rem',
                            borderRadius: '20px',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            backgroundColor: r.status === 'OPEN' ? 'rgba(255,77,77,0.2)' : (r.status === 'IN_PROGRESS' ? 'rgba(243,156,18,0.2)' : 'rgba(118,185,0,0.2)'),
                            color: r.status === 'OPEN' ? '#ff4d4d' : (r.status === 'IN_PROGRESS' ? '#f39c12' : '#76b900')
                          }}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="glass-panel" style={{ width: '400px', height: 'fit-content' }}>
              <h3 style={{ color: '#76b900', marginBottom: '1rem' }}>Raise New Ticket</h3>
              <form onSubmit={handleSubmitRequest} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <select
                  className="input-field"
                  style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
                  value={srForm.issueType}
                  onChange={e => setSrForm({ ...srForm, issueType: e.target.value })}
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Network/Connection">Network / Connection Drop</option>
                  <option value="Slow Speed">Slow Speed / Lag</option>
                  <option value="Hardware Issue">Hardware / Router Issue</option>
                  <option value="Billing Issue">Billing / Invoice Issue</option>
                  <option value="Account Issue">Account / Plan Upgrade</option>
                  <option value="Others">Others</option>
                </select>

                <textarea
                  className="input-field"
                  placeholder="Describe your issue in detail..."
                  rows="5"
                  value={srForm.description}
                  onChange={e => setSrForm({ ...srForm, description: e.target.value })}
                  required
                ></textarea>

                <button type="submit" className="btn-primary" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                  <AlertCircle size={20} /> Submit Ticket
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'Profile Settings' && (
          <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto', width: '100%' }}>
            <h3 style={{ color: '#76b900', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <User size={24} /> My Profile
            </h3>
            <form onSubmit={handleProfileUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ color: '#aaa', fontSize: '0.9rem' }}>Username / Name</label>
                <div style={{ fontSize: '1.2rem', padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>{user.username}</div>
              </div>
              <div>
                <label style={{ color: '#aaa', fontSize: '0.9rem' }}>Mobile Number</label>
                <input className="input-field" type="text" value={profileForm.mobilenumber} onChange={e => setProfileForm({ ...profileForm, mobilenumber: e.target.value })} style={{ margin: '0.5rem 0' }} />
              </div>
              <div>
                <label style={{ color: '#aaa', fontSize: '0.9rem' }}>Email</label>
                <input className="input-field" type="email" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} placeholder="Enter email address" style={{ margin: '0.5rem 0' }} />
              </div>
              <div>
                <label style={{ color: '#aaa', fontSize: '0.9rem' }}>City</label>
                <input className="input-field" type="text" value={profileForm.city} onChange={e => setProfileForm({ ...profileForm, city: e.target.value })} style={{ margin: '0.5rem 0' }} />
              </div>
              <div>
                <label style={{ color: '#aaa', fontSize: '0.9rem' }}>Address</label>
                <textarea className="input-field" rows="3" value={profileForm.address} onChange={e => setProfileForm({ ...profileForm, address: e.target.value })} placeholder="Full address" style={{ margin: '0.5rem 0' }}></textarea>
              </div>
              <button className="btn-secondary" type="submit" style={{ marginTop: '1rem' }}>
                Save Changes
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
