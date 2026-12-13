import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, BriefcaseBusiness, CalendarDays,
  ChartNoAxesCombined, Settings, Search, Bell, Plus,
  ArrowUpRight, CircleCheck, Users, Menu, X, LogOut,
  Mail, Lock, User, Eye, EyeOff, GraduationCap, ShieldCheck,
  Pencil, Trash2, MapPin, Building2, Filter, RefreshCw
} from 'lucide-react';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
const STATUSES = ['Applied', 'Assessment', 'Interview', 'Shortlisted', 'Offered', 'Rejected'];
const JOB_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract'];
const EMPTY_AUTH = { name: '', email: '', password: '' };
const EMPTY_APPLICATION = {
  company: '', role: '', location: '', jobType: 'Full-time',
  status: 'Applied', appliedAt: new Date().toISOString().slice(0, 10), notes: ''
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authPage, setAuthPage] = useState('login');
  const [authRole, setAuthRole] = useState('student');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState('Dashboard');
  const [form, setForm] = useState(EMPTY_AUTH);
  const [message, setMessage] = useState('');

  const [applications, setApplications] = useState([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [applicationError, setApplicationError] = useState('');
  const [applicationMessage, setApplicationMessage] = useState('');
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);
  const [applicationForm, setApplicationForm] = useState(EMPTY_APPLICATION);
  const [savingApplication, setSavingApplication] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Applications', icon: BriefcaseBusiness },
    { name: 'Interviews', icon: CalendarDays },
    { name: 'Analytics', icon: ChartNoAxesCombined },
    { name: 'Settings', icon: Settings },
  ];

  const token = () => sessionStorage.getItem('careertrack_token');

  const updateForm = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage('');
  };

  const apiRequest = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
        ...(options.headers || {}),
      },
    });
    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error('Server returned an invalid response.');
    }
    if (!response.ok) throw new Error(data?.message || 'Request failed. Please try again.');
    return data;
  }, []);

  const loadApplications = useCallback(async () => {
    if (!token()) return;
    setApplicationsLoading(true);
    setApplicationError('');
    try {
      const data = await apiRequest('/applications');
      setApplications(Array.isArray(data.applications) ? data.applications : []);
    } catch (error) {
      setApplicationError(error.message || 'Could not load applications.');
    } finally {
      setApplicationsLoading(false);
    }
  }, [apiRequest]);

  useEffect(() => {
    if (isLoggedIn && user?.role === 'student') loadApplications();
  }, [isLoggedIn, user, loadApplications]);

  const submitAuthRequest = async (endpoint, payload) => {
    const response = await fetch(`${API_URL}/auth/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    let data;
    try { data = await response.json(); }
    catch { throw new Error('The server returned an invalid response.'); }
    if (!response.ok) throw new Error(data?.message || 'Authentication failed. Please try again.');
    if (!data?.token || !data?.user) throw new Error('The server response is missing login information.');
    return data;
  };

  const finishLogin = (data) => {
    sessionStorage.setItem('careertrack_token', data.token);
    setUser(data.user);
    setIsLoggedIn(true);
    setActivePage('Dashboard');
    setForm(EMPTY_AUTH);
    setMessage('');
    setShowPassword(false);
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setMessage('Please fill in all fields.');
      return;
    }
    if (form.password.length < 8) {
      setMessage('Password must contain at least 8 characters.');
      return;
    }
    setIsSubmitting(true);
    setMessage('Creating your account...');
    try {
      const data = await submitAuthRequest('register', {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      finishLogin(data);
    } catch (error) {
      setMessage(error.message || 'Unable to create your account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogin = async (e, role = 'student') => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setMessage('Please enter your email and password.');
      return;
    }
    setIsSubmitting(true);
    setMessage('Signing in...');
    try {
      const data = await submitAuthRequest('login', {
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role,
      });
      finishLogin(data);
    } catch (error) {
      setMessage(error.message || 'Unable to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('careertrack_token');
    setIsLoggedIn(false);
    setUser(null);
    setApplications([]);
    setActivePage('Dashboard');
    setAuthPage('login');
    setAuthRole('student');
    setMenuOpen(false);
    setForm(EMPTY_AUTH);
    setMessage('');
  };

  const openNewApplication = () => {
    setEditingApplication(null);
    setApplicationForm(EMPTY_APPLICATION);
    setApplicationMessage('');
    setShowApplicationForm(true);
  };

  const openEditApplication = (item) => {
    setEditingApplication(item);
    setApplicationForm({
      company: item.company || '',
      role: item.role || '',
      location: item.location || '',
      jobType: item.jobType || 'Full-time',
      status: item.status || 'Applied',
      appliedAt: item.appliedAt ? new Date(item.appliedAt).toISOString().slice(0, 10) : '',
      notes: item.notes || '',
    });
    setApplicationMessage('');
    setShowApplicationForm(true);
  };

  const updateApplicationForm = (e) => {
    setApplicationForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setApplicationMessage('');
  };

  const saveApplication = async (e) => {
    e.preventDefault();
    if (!applicationForm.company.trim() || !applicationForm.role.trim()) {
      setApplicationMessage('Company name and job role are required.');
      return;
    }
    setSavingApplication(true);
    setApplicationMessage('');
    const payload = {
      ...applicationForm,
      company: applicationForm.company.trim(),
      role: applicationForm.role.trim(),
      location: applicationForm.location.trim(),
      appliedAt: applicationForm.appliedAt || undefined,
      notes: applicationForm.notes.trim(),
    };
    try {
      if (editingApplication) {
        await apiRequest(`/applications/${editingApplication._id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setApplicationMessage('Application updated successfully.');
      } else {
        await apiRequest('/applications', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setApplicationMessage('Application saved successfully.');
      }
      await loadApplications();
      setShowApplicationForm(false);
      setEditingApplication(null);
      setApplicationForm(EMPTY_APPLICATION);
    } catch (error) {
      setApplicationMessage(error.message || 'Unable to save application.');
    } finally {
      setSavingApplication(false);
    }
  };

  const deleteApplication = async (item) => {
    const confirmed = window.confirm(`Delete the ${item.role} application at ${item.company}?`);
    if (!confirmed) return;
    try {
      await apiRequest(`/applications/${item._id}`, { method: 'DELETE' });
      setApplications((prev) => prev.filter((application) => application._id !== item._id));
      setApplicationError('');
    } catch (error) {
      setApplicationError(error.message || 'Unable to delete application.');
    }
  };

  const filteredApplications = useMemo(() => applications.filter((item) => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch = !query || [item.company, item.role, item.location].some((value) =>
      (value || '').toLowerCase().includes(query));
    return matchesStatus && matchesSearch;
  }), [applications, searchTerm, statusFilter]);

  const stats = [
    { title: 'Total Applications', value: applications.length, icon: BriefcaseBusiness },
    { title: 'Interviews Scheduled', value: applications.filter((a) => a.status === 'Interview').length, icon: CalendarDays },
    { title: 'Shortlisted', value: applications.filter((a) => a.status === 'Shortlisted').length, icon: Users },
    { title: 'Offers Received', value: applications.filter((a) => a.status === 'Offered').length, icon: CircleCheck },
  ];

  if (!isLoggedIn) {
    return (
      <div className="auth-screen">
        <div className="auth-brand">
          <div className="brand-icon">C</div>
          <span>Career<span className="brand-light">Track</span></span>
        </div>
        <div className="auth-card">
          <div className="auth-heading-icon">
            {authRole === 'admin' ? <ShieldCheck size={28} /> : <GraduationCap size={28} />}
          </div>
          <div className="auth-role-switch" role="tablist" aria-label="Choose account type">
            <button type="button" className={authRole === 'student' ? 'active' : ''} onClick={() => {
              setAuthRole('student'); setAuthPage('login'); setMessage(''); setForm(EMPTY_AUTH);
            }}>Student</button>
            <button type="button" className={authRole === 'admin' ? 'active' : ''} onClick={() => {
              setAuthRole('admin'); setAuthPage('login'); setMessage(''); setForm(EMPTY_AUTH);
            }}><ShieldCheck size={15} /> Admin</button>
          </div>
          <h1>{authRole === 'admin' ? 'Admin Portal' : authPage === 'login' ? 'Welcome back!' : 'Create your account'}</h1>
          <p>{authRole === 'admin' ? 'Secure sign-in for CareerTrack administrators.' : authPage === 'login' ? 'Sign in to continue your career journey.' : 'Start managing your career opportunities today.'}</p>
          <form onSubmit={(e) => authRole === 'admin' ? handleLogin(e, 'admin') : authPage === 'login' ? handleLogin(e, 'student') : handleSignup(e)}>
            {authRole === 'student' && authPage === 'signup' && (
              <label className="auth-field">Full name
                <div className="auth-input-wrap"><User size={18} /><input name="name" placeholder="Enter your full name" value={form.name} onChange={updateForm} autoComplete="name" /></div>
              </label>
            )}
            <label className="auth-field">Email address
              <div className="auth-input-wrap"><Mail size={18} /><input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={updateForm} autoComplete="email" /></div>
            </label>
            <label className="auth-field">Password
              <div className="auth-input-wrap">
                <Lock size={18} />
                <input type={showPassword ? 'text' : 'password'} name="password" placeholder="Enter your password" value={form.password} onChange={updateForm} autoComplete={authPage === 'login' ? 'current-password' : 'new-password'} />
                <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </label>
            {message && <div className="auth-message">{message}</div>}
            <button className="auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Please wait...' : authPage === 'login' ? 'Sign In' : 'Create Account'}<ArrowUpRight size={17} /></button>
          </form>
          {authRole === 'student' ? (
            <div className="auth-switch">{authPage === 'login' ? "Don't have an account?" : 'Already have an account?'}
              <button type="button" onClick={() => { setAuthPage(authPage === 'login' ? 'signup' : 'login'); setMessage(''); setForm(EMPTY_AUTH); }}>{authPage === 'login' ? 'Sign Up' : 'Sign In'}</button>
            </div>
          ) : <p className="admin-security-note"><Lock size={14} /> Admin accounts are provisioned securely by the system.</p>}
        </div>
        <p className="auth-footer">© 2026 CareerTrack. Built for your next opportunity.</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">C</div><span>Career<span className="brand-light">Track</span></span>
          <button className="close-menu" onClick={() => setMenuOpen(false)}><X size={20} /></button>
        </div>
        <div className="nav-label">MENU</div>
        <nav>{navigation.map((item) => {
          const Icon = item.icon;
          return <button key={item.name} className={`nav-item ${activePage === item.name ? 'active' : ''}`} onClick={() => { setActivePage(item.name); setMenuOpen(false); }}>
            <Icon size={19} /><span>{item.name}</span>
          </button>;
        })}</nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card"><div className="upgrade-icon">✦</div><h3>Ready for your next step?</h3><p>Keep your career journey moving forward.</p>
            <button onClick={() => { setActivePage('Applications'); openNewApplication(); }}>Add application <ArrowUpRight size={15} /></button>
          </div>
          <div className="profile">
            <div className="avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <div><h4>{user?.name}</h4><p>{user?.role === 'admin' ? 'Administrator Account' : 'Student Account'}</p></div>
            <button className="logout-button" onClick={handleLogout} title="Logout"><LogOut size={18} /></button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu size={22} /></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{activePage}</strong></div>
          <div className="topbar-right">
            <div className="search-box"><Search size={17} /><input placeholder="Search anything..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
            <button className="notification" type="button" aria-label="Notifications"><Bell size={19} /></button>
            <div className="top-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
          </div>
        </header>

        <section className="page-content">
          <div className="welcome-row">
            <div><div className="eyebrow">YOUR CAREER OVERVIEW</div><h1>{activePage === 'Dashboard' ? `Welcome, ${user?.name}!` : activePage}</h1>
              <p>Track your progress and take the next step towards your dream career.</p></div>
            {activePage === 'Applications' && <button className="primary-button" onClick={openNewApplication}><Plus size={18} /> Add Application</button>}
          </div>

          {activePage === 'Dashboard' && (
            <>
              <div className="stats-grid">{stats.map((stat) => {
                const Icon = stat.icon;
                return <div className="stat-card" key={stat.title}><div className="stat-top"><div className="stat-icon"><Icon size={19} /></div></div><h2>{stat.value}</h2><p>{stat.title}</p></div>;
              })}</div>
              <div className="content-grid">
                <section className="panel applications-panel">
                  <div className="panel-header"><div><h2>Recent Applications</h2><p>Your latest job and internship applications.</p></div>
                    <button className="text-button" onClick={() => setActivePage('Applications')}>View all <ArrowUpRight size={15} /></button></div>
                  {applications.length === 0 ? <div className="empty-state"><BriefcaseBusiness size={30} /><h3>No applications yet</h3><p>Add your first job or internship application to get started.</p></div> :
                    <div className="application-list">{applications.slice(0, 4).map((item) => <div className="application-row" key={item._id}><div><strong>{item.role}</strong><p>{item.company} · {item.location || 'Location not specified'}</p></div><span className={`status-pill status-${item.status.toLowerCase()}`}>{item.status}</span></div>)}</div>}
                </section>
                <section className="panel activity-panel"><div className="panel-header"><div><h2>Application Summary</h2><p>Your current progress.</p></div></div>
                  <div className="summary-list">{STATUSES.map((status) => <div className="summary-row" key={status}><span>{status}</span><strong>{applications.filter((a) => a.status === status).length}</strong></div>)}</div>
                </section>
              </div>
            </>
          )}

          {activePage === 'Applications' && (
            <section className="panel applications-page">
              <div className="panel-header"><div><h2>My Applications</h2><p>Manage and track every job or internship you apply for.</p></div>
                <button className="secondary-action" onClick={loadApplications} disabled={applicationsLoading}><RefreshCw size={16} /> Refresh</button></div>
              <div className="application-toolbar">
                <div className="application-search"><Search size={17} /><input placeholder="Search company, role or location..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
                <div className="filter-control"><Filter size={16} /><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option>All</option>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></div>
              </div>
              {applicationError && <div className="inline-error">{applicationError}</div>}
              {applicationsLoading ? <div className="empty-state"><RefreshCw size={28} /><h3>Loading applications...</h3></div> :
                filteredApplications.length === 0 ? <div className="empty-state"><BriefcaseBusiness size={30} /><h3>{applications.length ? 'No matching applications' : 'No applications yet'}</h3><p>{applications.length ? 'Try changing your search or status filter.' : 'Click Add Application to save your first job or internship.'}</p></div> :
                <div className="application-table-wrap"><table className="application-table"><thead><tr><th>Company / Role</th><th>Location</th><th>Type</th><th>Applied date</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>{filteredApplications.map((item) => <tr key={item._id}><td><strong>{item.company}</strong><small>{item.role}</small></td><td>{item.location || '—'}</td><td>{item.jobType}</td><td>{item.appliedAt ? new Date(item.appliedAt).toLocaleDateString() : '—'}</td><td><span className={`status-pill status-${item.status.toLowerCase()}`}>{item.status}</span></td><td><div className="row-actions"><button type="button" title="Edit" onClick={() => openEditApplication(item)}><Pencil size={16} /></button><button type="button" title="Delete" onClick={() => deleteApplication(item)}><Trash2 size={16} /></button></div></td></tr>)}</tbody>
                </table></div>}
            </section>
          )}

          {activePage === 'Interviews' && <section className="panel page-placeholder"><CalendarDays size={34} /><h2>Interviews</h2><p>Interview scheduling will be connected in the next module. Applications with Interview status are visible in your application tracker.</p></section>}
          {activePage === 'Analytics' && <section className="panel page-placeholder"><ChartNoAxesCombined size={34} /><h2>Application Analytics</h2><p>Overview based on your saved applications.</p><div className="summary-list">{STATUSES.map((status) => <div className="summary-row" key={status}><span>{status}</span><strong>{applications.filter((a) => a.status === status).length}</strong></div>)}</div></section>}
          {activePage === 'Settings' && <section className="panel page-placeholder"><Settings size={34} /><h2>Account Settings</h2><p><strong>{user?.name}</strong><br />{user?.email}<br />{user?.role}</p><button className="primary-button" onClick={handleLogout}><LogOut size={17} /> Logout</button></section>}

          <footer>© 2026 CareerTrack. Built for your next opportunity.</footer>
        </section>
      </main>

      {showApplicationForm && (
        <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowApplicationForm(false); }}>
          <section className="application-modal" role="dialog" aria-modal="true" aria-labelledby="application-modal-title">
            <div className="modal-heading"><div><span className="eyebrow">{editingApplication ? 'UPDATE YOUR RECORD' : 'NEW OPPORTUNITY'}</span><h2 id="application-modal-title">{editingApplication ? 'Edit Application' : 'Add Application'}</h2><p>Enter the details of the job or internship you applied for.</p></div>
              <button type="button" className="modal-close" onClick={() => setShowApplicationForm(false)} aria-label="Close"><X size={20} /></button></div>
            <form onSubmit={saveApplication}>
              <div className="application-form-grid">
                <label>Company name *<input name="company" value={applicationForm.company} onChange={updateApplicationForm} placeholder="e.g. TCS" required /></label>
                <label>Job role *<input name="role" value={applicationForm.role} onChange={updateApplicationForm} placeholder="e.g. Software Engineer" required /></label>
                <label>Location<div className="field-with-icon"><MapPin size={16} /><input name="location" value={applicationForm.location} onChange={updateApplicationForm} placeholder="e.g. Hyderabad / Remote" /></div></label>
                <label>Job type<select name="jobType" value={applicationForm.jobType} onChange={updateApplicationForm}>{JOB_TYPES.map((type) => <option key={type}>{type}</option>)}</select></label>
                <label>Application date<input type="date" name="appliedAt" value={applicationForm.appliedAt} onChange={updateApplicationForm} /></label>
                <label>Application status<select name="status" value={applicationForm.status} onChange={updateApplicationForm}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>
                <label className="form-full">Notes<textarea name="notes" value={applicationForm.notes} onChange={updateApplicationForm} rows="3" maxLength="3000" placeholder="Add recruiter details, job link, follow-up notes, etc." /></label>
              </div>
              {applicationMessage && <div className="inline-error">{applicationMessage}</div>}
              <div className="modal-actions"><button type="button" className="secondary-action" onClick={() => setShowApplicationForm(false)}>Cancel</button><button type="submit" className="primary-button" disabled={savingApplication}>{savingApplication ? 'Saving...' : editingApplication ? 'Save Changes' : 'Save Application'}</button></div>
            </form>
          </section>
        </div>
      )}

      <style>{`
        .application-page { min-width: 0; }
        .application-toolbar { display:flex; gap:12px; margin:22px 0; flex-wrap:wrap; }
        .application-search,.filter-control { display:flex; align-items:center; gap:9px; border:1px solid #e2e8f0; background:#fff; border-radius:10px; padding:0 12px; min-height:44px; color:#64748b; }
        .application-search { flex:1; min-width:220px; }
        .application-search input { border:0; outline:0; width:100%; background:transparent; color:#0f172a; }
        .filter-control select { border:0; outline:0; background:transparent; color:#334155; padding:10px 2px; }
        .secondary-action { display:inline-flex; align-items:center; gap:8px; border:1px solid #dbe4ef; background:#fff; color:#334155; border-radius:9px; padding:10px 14px; cursor:pointer; font-weight:600; }
        .secondary-action:disabled { opacity:.6; cursor:wait; }
        .application-table-wrap { overflow-x:auto; }
        .application-table { width:100%; border-collapse:collapse; text-align:left; min-width:720px; }
        .application-table th { color:#64748b; font-size:12px; text-transform:uppercase; letter-spacing:.04em; padding:13px 12px; border-bottom:1px solid #e8edf4; }
        .application-table td { padding:15px 12px; border-bottom:1px solid #eef2f7; color:#475569; font-size:14px; }
        .application-table td strong,.application-table td small { display:block; }
        .application-table td strong { color:#172554; }
        .application-table td small { color:#64748b; margin-top:4px; }
        .status-pill { display:inline-flex; border-radius:999px; padding:5px 10px; font-size:12px; font-weight:650; background:#eff6ff; color:#1d4ed8; white-space:nowrap; }
        .status-interview,.status-shortlisted { background:#f3e8ff; color:#7e22ce; }
        .status-offered { background:#dcfce7; color:#15803d; }
        .status-rejected { background:#fee2e2; color:#b91c1c; }
        .status-assessment { background:#fef3c7; color:#92400e; }
        .row-actions { display:flex; gap:7px; }
        .row-actions button,.modal-close { display:grid; place-items:center; border:0; background:#f1f5f9; color:#475569; border-radius:8px; padding:8px; cursor:pointer; }
        .inline-error { background:#fff1f2; color:#be123c; border:1px solid #fecdd3; padding:11px 13px; border-radius:9px; margin:12px 0; font-size:14px; }
        .application-list,.summary-list { display:flex; flex-direction:column; gap:0; }
        .application-row,.summary-row { display:flex; justify-content:space-between; align-items:center; gap:12px; padding:13px 0; border-bottom:1px solid #edf2f7; }
        .application-row p { margin:5px 0 0; color:#64748b; font-size:13px; }
        .summary-row { color:#475569; }
        .summary-row strong { color:#172554; }
        .modal-backdrop { position:fixed; inset:0; z-index:1000; background:rgba(15,23,42,.48); display:flex; align-items:center; justify-content:center; padding:20px; overflow-y:auto; }
        .application-modal { width:min(680px,100%); max-height:calc(100vh - 40px); overflow-y:auto; background:#fff; border-radius:18px; padding:26px; box-shadow:0 24px 70px rgba(15,23,42,.22); }
        .modal-heading { display:flex; justify-content:space-between; gap:16px; margin-bottom:22px; }
        .modal-heading h2 { margin:7px 0 5px; color:#172554; }
        .modal-heading p { margin:0; color:#64748b; font-size:14px; }
        .modal-close { align-self:flex-start; }
        .application-form-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        .application-form-grid label { display:flex; flex-direction:column; gap:7px; color:#334155; font-size:13px; font-weight:650; }
        .application-form-grid input,.application-form-grid select,.application-form-grid textarea { width:100%; box-sizing:border-box; border:1px solid #dbe4ef; border-radius:9px; padding:11px 12px; color:#0f172a; background:#fff; font:inherit; font-weight:400; outline:none; }
        .application-form-grid input:focus,.application-form-grid select:focus,.application-form-grid textarea:focus { border-color:#60a5fa; box-shadow:0 0 0 3px rgba(96,165,250,.15); }
        .application-form-grid textarea { resize:vertical; }
        .form-full { grid-column:1/-1; }
        .field-with-icon { display:flex; align-items:center; gap:8px; border:1px solid #dbe4ef; border-radius:9px; padding-left:10px; color:#94a3b8; }
        .field-with-icon input { border:0; }
        .modal-actions { display:flex; justify-content:flex-end; gap:10px; margin-top:22px; }
        @media(max-width:600px) { .application-form-grid { grid-template-columns:1fr; } .form-full { grid-column:auto; } .application-modal { padding:20px; } }
      `}</style>
    </div>
  );
}

export default App;
