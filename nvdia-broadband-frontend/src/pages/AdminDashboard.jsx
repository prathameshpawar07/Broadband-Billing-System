import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  LogOut,
  Search,
  Bell,
  Megaphone,
  CheckCircle,
  AlertTriangle,
  DollarSign,
  Wifi,
  Download,
  Trash2,
  Loader
} from 'lucide-react';

const api = axios.create({ baseURL: 'http://localhost:8080/api' });

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [users, setUsers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [requests, setRequests] = useState([]);
  const [bills, setBills] = useState([]);
  
  const [billForm, setBillForm] = useState({ mobile: '', planId: '' });
  const [newPlanForm, setNewPlanForm] = useState({ planName: '', speed: '', price: '', validity: '30 Days', type: 'Broadband' });
  const [announcementForm, setAnnouncementForm] = useState({ title: '', type: 'INFO', message: '' });
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isLoading, setIsLoading] = useState(true);
  const [isTabLoading, setIsTabLoading] = useState(false);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      navigate('/login');
      return;
    }
    
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    try {
      const [usersRes, plansRes, reqsRes, billsRes] = await Promise.all([
        api.get('/auth/users').catch(() => ({ data: [] })),
        api.get('/broadband/plans').catch(() => ({ data: [] })),
        api.get('/requests').catch(() => ({ data: [] })),
        api.get('/broadband/bills').catch(() => ({ data: [] }))
      ]);
      setUsers(usersRes.data);
      setPlans(plansRes.data);
      setRequests(reqsRes.data);
      setBills(billsRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load admin data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateBill = async (e) => {
    e.preventDefault();
    if(!billForm.mobile || !billForm.planId) return toast.warning("Please fill all details");
    try {
      const u = users.find(x => x.mobilenumber.toString() === billForm.mobile);
      if(!u) return toast.error("Customer not found with this mobile number");

      await api.post('/broadband/bills', {
        customerName: u.username,
        customerMobile: u.mobilenumber.toString(),
        customerAddress: u.city,
        plan: { id: parseInt(billForm.planId) }
      });
      toast.success('Bill generated successfully!');
      setBillForm({ mobile: '', planId: '' });
      fetchData(); // Refresh bills
    } catch(err) {
      toast.error("Failed to generate bill");
    }
  };

  const handleResolveRequest = async (id) => {
    try {
      await api.put(`/requests/${id}/resolve`);
      toast.success("Request marked as resolved.");
      fetchData();
    } catch(err) {
      toast.error("Failed to resolve request.");
    }
  };

  const toggleUserStatus = async (u) => {
    const newStatus = u.status === 'Suspended' ? 'Active' : 'Suspended';
    try {
      await api.put(`/auth/users/${u.id}/status`, { status: newStatus });
      toast.success(`User marked as ${newStatus}`);
      fetchData();
    } catch(err) {
      toast.error("Failed to update status");
    }
  };

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    try {
      await api.post('/broadband/plans', {
        ...newPlanForm,
        price: parseFloat(newPlanForm.price)
      });
      toast.success("Plan created successfully!");
      setNewPlanForm({ planName: '', speed: '', price: '', validity: '30 Days', type: 'Broadband' });
      fetchData();
    } catch(err) {
      toast.error("Failed to create plan.");
    }
  };

  const handleDeletePlan = async (id) => {
    try {
      await api.delete(`/broadband/plans/${id}`);
      toast.success("Plan deleted successfully!");
      fetchData();
    } catch(err) {
      toast.error("Failed to delete plan.");
    }
  };

  const handleBroadcastAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await api.post('/announcements', announcementForm);
      toast.success("Announcement broadcasted successfully!");
      setAnnouncementForm({ title: '', type: 'INFO', message: '' });
    } catch (err) {
      toast.error("Failed to broadcast announcement.");
    }
  };

  const exportCustomersToCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,ID,Name,Mobile,City,Status\n" 
      + filteredUsers.map(u => `${u.id},${u.username},${u.mobilenumber},${u.city || 'N/A'},${u.status || 'Active'}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "customers_report.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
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

  // Computed Stats
  const totalRevenue = bills.filter(b => b.status === 'PAID').reduce((acc, b) => acc + b.price, 0);
  const pendingBills = bills.filter(b => b.status !== 'PAID').length;
  const openRequests = requests.filter(r => r.status === 'OPEN').length;

  // Filtered Users
  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.mobilenumber.toString().includes(searchQuery)
  );

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', background: '#0a0a0a', justifyContent: 'center', alignItems: 'center', color: '#76b900' }}>
        <Loader size={60} className="spinner" style={{ animation: 'spin 1s linear infinite', marginBottom: '1rem' }} />
        <h2 style={{ letterSpacing: '2px' }}>LOADING ADMIN CONSOLE...</h2>
        <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem', padding: '0 1rem' }}>
          <Settings size={32} color="#76b900" />
          <h2 style={{ color: '#fff', fontSize: '1.5rem', margin: 0 }}>Admin Portal</h2>
        </div>
        
        <NavItem icon={LayoutDashboard} label="Dashboard" tabName="Dashboard" />
        <NavItem icon={Users} label="Customers" tabName="Customers" />
        <NavItem icon={Wifi} label="Plan Management" tabName="Plans" />
        <NavItem icon={FileText} label="Bill Generator" tabName="Bill Generator" />
        <NavItem icon={Bell} label="Service Requests" tabName="Service Requests" />
        <NavItem icon={Megaphone} label="Announcements" tabName="Announcements" />
        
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
      <div className="content-area" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', position: 'relative' }}>
        
        {/* Topbar Welcome */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Overview</h1>
            <p style={{ color: '#aaa', marginTop: '0.5rem' }}>Monitor system metrics and manage operations.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.1)', padding: '0.8rem 1.5rem', borderRadius: '30px' }}>
              Admin Panel Access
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              
              <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
                <div style={{ background: 'rgba(118, 185, 0, 0.2)', padding: '1rem', borderRadius: '50%' }}>
                  <Users size={32} color="#76b900" />
                </div>
                <div>
                  <p style={{ color: '#aaa', fontSize: '0.9rem' }}>Total Customers</p>
                  <h2 style={{ fontSize: '2rem', margin: 0 }}>{users.length}</h2>
                </div>
              </div>

              <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
                <div style={{ background: 'rgba(118, 185, 0, 0.2)', padding: '1rem', borderRadius: '50%' }}>
                  <DollarSign size={32} color="#76b900" />
                </div>
                <div>
                  <p style={{ color: '#aaa', fontSize: '0.9rem' }}>Total Revenue</p>
                  <h2 style={{ fontSize: '2rem', margin: 0 }}>₹{totalRevenue}</h2>
                </div>
              </div>

              <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
                <div style={{ background: 'rgba(255, 77, 77, 0.2)', padding: '1rem', borderRadius: '50%' }}>
                  <AlertTriangle size={32} color="#ff4d4d" />
                </div>
                <div>
                  <p style={{ color: '#aaa', fontSize: '0.9rem' }}>Pending Bills</p>
                  <h2 style={{ fontSize: '2rem', margin: 0 }}>{pendingBills}</h2>
                </div>
              </div>

              <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
                <div style={{ background: 'rgba(243, 156, 18, 0.2)', padding: '1rem', borderRadius: '50%' }}>
                  <Bell size={32} color="#f39c12" />
                </div>
                <div>
                  <p style={{ color: '#aaa', fontSize: '0.9rem' }}>Open Tickets</p>
                  <h2 style={{ fontSize: '2rem', margin: 0 }}>{openRequests}</h2>
                </div>
              </div>

            </div>
          </>
        )}

        {/* Customers Tab */}
        {activeTab === 'Customers' && (
          <div className="glass-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ color: '#76b900', margin: 0 }}>Customer Directory</h2>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ position: 'relative' }}>
                  <Search size={18} style={{ position: 'absolute', left: '10px', top: '12px', color: '#aaa' }} />
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="Search by name or mobile..." 
                    style={{ paddingLeft: '35px', margin: 0, width: '300px' }}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '5px' }} onClick={exportCustomersToCSV}>
                  <Download size={18} /> Export
                </button>
              </div>
            </div>
            
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Account ID</th>
                  <th>Customer Name</th>
                  <th>Mobile Number</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => (
                  <tr key={u.id}>
                    <td>ACC-{u.id.toString().padStart(4, '0')}</td>
                    <td>{u.username}</td>
                    <td>{u.mobilenumber}</td>
                    <td>{u.city || 'N/A'}</td>
                    <td><span style={{ color: u.status === 'Suspended' ? '#ff4d4d' : '#76b900', fontWeight: 'bold' }}>{u.status || 'Active'}</span></td>
                    <td>
                      <button 
                        style={{ padding: '0.4rem 0.8rem', borderRadius: '5px', border: 'none', cursor: 'pointer', color: '#fff', backgroundColor: u.status === 'Suspended' ? '#76b900' : '#ff4d4d' }} 
                        onClick={() => toggleUserStatus(u)}
                      >
                        {u.status === 'Suspended' ? 'Activate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: '#aaa' }}>No customers found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Plans Management Tab */}
        {activeTab === 'Plans' && (
          <div style={{ display: 'flex', gap: '2rem' }}>
            <div className="glass-panel" style={{ flex: 2 }}>
              <h2 style={{ color: '#76b900', margin: '0 0 1.5rem 0' }}>Broadband Plans</h2>
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Plan Name</th>
                    <th>Speed</th>
                    <th>Price</th>
                    <th>Type</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map(p => (
                    <tr key={p.id}>
                      <td>{p.planName}</td>
                      <td>{p.speed}</td>
                      <td>₹{p.price}</td>
                      <td>{p.type}</td>
                      <td>
                        <button style={{ background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer' }} onClick={() => handleDeletePlan(p.id)}>
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="glass-panel" style={{ flex: 1, height: 'fit-content' }}>
              <h3 style={{ color: '#76b900', marginBottom: '1.5rem' }}>Create New Plan</h3>
              <form onSubmit={handleCreatePlan} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <input className="input-field" type="text" placeholder="Plan Name" value={newPlanForm.planName} onChange={e => setNewPlanForm({...newPlanForm, planName: e.target.value})} required />
                <input className="input-field" type="text" placeholder="Speed (e.g. 100 Mbps)" value={newPlanForm.speed} onChange={e => setNewPlanForm({...newPlanForm, speed: e.target.value})} required />
                <input className="input-field" type="number" placeholder="Price (₹)" value={newPlanForm.price} onChange={e => setNewPlanForm({...newPlanForm, price: e.target.value})} required />
                <select className="input-field" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} value={newPlanForm.type} onChange={e => setNewPlanForm({...newPlanForm, type: e.target.value})}>
                  <option value="Broadband">Broadband</option>
                  <option value="OTT">OTT Add-on</option>
                </select>
                <button type="submit" className="btn-primary">Create Plan</button>
              </form>
            </div>
          </div>
        )}

        {/* Bill Generator Tab */}
        {activeTab === 'Bill Generator' && (
          <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto', width: '100%' }}>
            <h2 style={{ color: '#76b900', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FileText size={24} /> Generate Invoice
            </h2>
            <form onSubmit={handleGenerateBill} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ color: '#aaa', fontSize: '0.9rem' }}>Customer Mobile Number</label>
                <input 
                  className="input-field" 
                  type="text" 
                  placeholder="Enter 10-digit mobile number"
                  value={billForm.mobile}
                  onChange={e => setBillForm({...billForm, mobile: e.target.value})}
                  required 
                  style={{ marginTop: '0.5rem' }}
                />
              </div>
              
              <div>
                <label style={{ color: '#aaa', fontSize: '0.9rem' }}>Assign Broadband Plan</label>
                <select 
                  className="input-field" 
                  value={billForm.planId}
                  onChange={e => setBillForm({...billForm, planId: e.target.value})}
                  required
                  style={{ marginTop: '0.5rem', backgroundColor: 'rgba(0,0,0,0.5)' }}
                >
                  <option value="">Select a Plan</option>
                  {plans.map(p => (
                    <option key={p.id} value={p.id}>{p.planName} - ₹{p.price} / {p.validity}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle size={18} /> Generate Bill
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Service Requests Tab */}
        {activeTab === 'Service Requests' && (
          <div className="glass-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ color: '#76b900', margin: 0 }}>Support Tickets</h2>
            </div>
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Customer Mobile</th>
                  <th>Issue Category</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(r => (
                  <tr key={r.id}>
                    <td>TKT-{r.id.toString().padStart(4, '0')}</td>
                    <td>{r.userMobile}</td>
                    <td>{r.issueType}</td>
                    <td style={{ maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.description}</td>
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
                    <td>
                      {r.status !== 'RESOLVED' && (
                        <button className="btn-secondary" style={{ padding: '0.4rem 1rem', display: 'flex', alignItems: 'center', gap: '5px' }} onClick={() => handleResolveRequest(r.id)}>
                          <CheckCircle size={14} /> Resolve
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {requests.length === 0 && (
                  <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: '#aaa' }}>No pending support tickets</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Announcements Tab */}
        {activeTab === 'Announcements' && (
          <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto', width: '100%' }}>
            <h2 style={{ color: '#76b900', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Megaphone size={24} /> Broadcast Announcement
            </h2>
            <form style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }} onSubmit={handleBroadcastAnnouncement}>
              <div>
                <label style={{ color: '#aaa', fontSize: '0.9rem' }}>Announcement Title</label>
                <input className="input-field" type="text" value={announcementForm.title} onChange={e => setAnnouncementForm({...announcementForm, title: e.target.value})} placeholder="e.g., Scheduled Maintenance" required style={{ marginTop: '0.5rem' }}/>
              </div>
              <div>
                <label style={{ color: '#aaa', fontSize: '0.9rem' }}>Announcement Type</label>
                <select className="input-field" value={announcementForm.type} onChange={e => setAnnouncementForm({...announcementForm, type: e.target.value})} required style={{ marginTop: '0.5rem', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                  <option value="INFO">Information</option>
                  <option value="WARNING">Maintenance / Warning</option>
                  <option value="PROMO">Promotional Offer</option>
                </select>
              </div>
              <div>
                <label style={{ color: '#aaa', fontSize: '0.9rem' }}>Message Content</label>
                <textarea className="input-field" rows="4" value={announcementForm.message} onChange={e => setAnnouncementForm({...announcementForm, message: e.target.value})} placeholder="Enter the announcement message to display to all users..." required style={{ marginTop: '0.5rem' }}></textarea>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Megaphone size={18} /> Publish Now
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
