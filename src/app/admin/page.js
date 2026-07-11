'use strict';
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [submissions, setSubmissions] = useState([]);
  const [filteredSubmissions, setFilteredSubmissions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedSub, setSelectedSub] = useState(null);

  // Login Modal inside Admin (for Access Denied fallback)
  const [loginCreds, setLoginCreds] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    const token = sessionStorage.getItem('adminToken');
    if (token === 'true') {
      setIsAuthenticated(true);
      fetchSubmissions();
    }
    setCheckingAuth(false);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      filterSubmissions();
    }
  }, [submissions, searchQuery, statusFilter, isAuthenticated]);

  const fetchSubmissions = async () => {
    try {
      const response = await fetch('/api/submissions');
      if (response.ok) {
        const data = await response.json();
        setSubmissions(data);
      } else {
        console.error('Failed to fetch submissions');
      }
    } catch (error) {
      console.error('Error fetching submissions:', error);
    }
  };

  const filterSubmissions = () => {
    const query = searchQuery.toLowerCase();
    const filtered = submissions.filter(sub => {
      const matchesQuery = 
        sub.personalInfo.name.toLowerCase().includes(query) ||
        sub.personalInfo.phone.toLowerCase().includes(query) ||
        (sub.personalInfo.email && sub.personalInfo.email.toLowerCase().includes(query)) ||
        (sub.courseInfo.programName && sub.courseInfo.programName.toLowerCase().includes(query));

      const matchesStatus = statusFilter === 'ALL' || sub.status === statusFilter;

      return matchesQuery && matchesStatus;
    });
    setFilteredSubmissions(filtered);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
  };

  const openDetails = (sub) => {
    setSelectedSub(sub);
  };

  const closeDetails = () => {
    setSelectedSub(null);
  };

  const updateStatus = async (newStatus) => {
    if (!selectedSub) return;

    try {
      const response = await fetch(`/api/submissions/${selectedSub.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        const updatedSubmissions = submissions.map(sub => {
          if (sub.id === selectedSub.id) {
            return { ...sub, status: newStatus };
          }
          return sub;
        });
        setSubmissions(updatedSubmissions);
        setSelectedSub(prev => ({ ...prev, status: newStatus }));
      } else {
        alert('Failed to update status.');
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const exportToCSV = () => {
    if (submissions.length === 0) {
      alert('No data to export!');
      return;
    }

    const headers = [
      'ID', 'Submission Date', 'Status', 'Name', 'Phone', 'Email', 'DOB', 'Gender', 'Address',
      'Highest Qualification', 'College', 'Passing Year',
      'Program Name', 'IELTS', 'Registration Date', 'Internship Interest', 'Placement Assistance'
    ];

    const csvRows = [headers.join(',')];

    submissions.forEach(sub => {
      const values = [
        sub.id,
        sub.submittedAt,
        sub.status,
        `"${sub.personalInfo.name.replace(/"/g, '""')}"`,
        sub.personalInfo.phone,
        sub.personalInfo.email || '',
        sub.personalInfo.dob || '',
        sub.personalInfo.gender || '',
        `"${(sub.personalInfo.address || '').replace(/"/g, '""')}"`,
        `"${(sub.educationalInfo.highestQualification || '').replace(/"/g, '""')}"`,
        `"${(sub.educationalInfo.college || '').replace(/"/g, '""')}"`,
        sub.educationalInfo.passingYear || '',
        `"${(sub.courseInfo.programName || '').replace(/"/g, '""')}"`,
        sub.courseInfo.ielts,
        sub.courseInfo.registrationDate || '',
        sub.courseInfo.internship,
        sub.courseInfo.placement
      ];
      csvRows.push(values.join(','));
    });

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `submissions_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('adminToken');
    setIsAuthenticated(false);
    router.push('/');
  };

  const handleAccessDeniedLogin = (e) => {
    e.preventDefault();
    if (loginCreds.username === 'admin' && loginCreds.password === 'wpadmin123') {
      sessionStorage.setItem('adminToken', 'true');
      setIsAuthenticated(true);
      fetchSubmissions();
    } else {
      setLoginError('Invalid username or password.');
    }
  };

  if (checkingAuth) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'sans-serif' }}>
        <h3>Loading authentication...</h3>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div>
        <header>
          <div className="logo-container">
            <img src="/logo.png" alt="World Passport Logo" />
          </div>
          <button className="btn btn-secondary" onClick={() => router.push('/')}>
            Back to Registration Form
          </button>
        </header>

        <main className="container" style={{ marginTop: '3rem' }}>
          <div className="card" style={{ maxWidth: '450px', margin: '0 auto' }}>
            <h2 className="card-title text-center" style={{ marginBottom: '1.5rem' }}>Access Denied</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '2rem', textAlign: 'center' }}>
              You must log in with admin privileges to view the student applications dashboard.
            </p>

            {loginError && (
              <div style={{ color: 'var(--accent)', fontSize: '0.85rem', marginBottom: '1rem', fontWeight: '600', textAlign: 'center' }}>
                ❌ {loginError}
              </div>
            )}

            <form onSubmit={handleAccessDeniedLogin}>
              <div className="form-group" style={{ marginBottom: '1.2rem' }}>
                <label htmlFor="username">Username</label>
                <input 
                  type="text" 
                  id="username" 
                  value={loginCreds.username}
                  onChange={(e) => setLoginCreds(prev => ({ ...prev, username: e.target.value }))}
                  placeholder="Enter admin username"
                  required 
                />
              </div>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label htmlFor="password">Password</label>
                <input 
                  type="password" 
                  id="password" 
                  value={loginCreds.password}
                  onChange={(e) => setLoginCreds(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="Enter admin password"
                  required 
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                🔑 Log In to Dashboard
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div>
      <header>
        <div className="logo-container">
          <img src="/logo.png" alt="World Passport Logo" />
        </div>
        <button 
          className="btn btn-secondary" 
          onClick={handleLogout}
          style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}
        >
          🚪 Log Out
        </button>
      </header>

      <main className="admin-container">
        <div className="admin-header">
          <h1 className="admin-title">Student Admissions Admin Panel</h1>
          <button className="btn btn-secondary" onClick={exportToCSV}>📥 Export CSV</button>
        </div>

        {/* Admin Controls */}
        <div className="admin-controls">
          <input 
            type="text" 
            className="search-box" 
            placeholder="Search by name, phone, email, or program..." 
            value={searchQuery}
            onChange={handleSearchChange}
          />
          <select 
            className="filter-box" 
            value={statusFilter}
            onChange={handleStatusFilterChange}
          >
            <option value="ALL">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {/* Submissions Table */}
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Application ID</th>
                <th>Date</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Program Name</th>
                <th>IELTS</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubmissions.map(sub => {
                const formattedDate = new Date(sub.submittedAt).toLocaleDateString();
                let badgeClass = 'badge-pending';
                if (sub.status === 'Approved') badgeClass = 'badge-approved';
                if (sub.status === 'Rejected') badgeClass = 'badge-rejected';

                return (
                  <tr key={sub.id}>
                    <td><strong>{sub.id}</strong></td>
                    <td>{formattedDate}</td>
                    <td>{sub.personalInfo.name}</td>
                    <td>{sub.personalInfo.phone}</td>
                    <td>{sub.courseInfo.programName || '-'}</td>
                    <td style={{ textTransform: 'uppercase' }}>{sub.courseInfo.ielts}</td>
                    <td><span className={`badge ${badgeClass}`}>{sub.status}</span></td>
                    <td>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} 
                        onClick={() => openDetails(sub)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredSubmissions.length === 0 && (
            <div className="no-data">
              No student submissions found.
            </div>
          )}
        </div>
      </main>

      {/* Details Modal */}
      {selectedSub && (
        <div className="modal active">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Application Details - {selectedSub.id}</h3>
              <button className="close-btn" onClick={closeDetails}>×</button>
            </div>
            <div className="modal-body">
              
              {/* Personal Info */}
              <div className="detail-section">
                <h4>Personal Details</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Full Name</label>
                    <span>{selectedSub.personalInfo.name || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Phone Number</label>
                    <span>{selectedSub.personalInfo.phone || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Email Address</label>
                    <span>{selectedSub.personalInfo.email || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Date of Birth</label>
                    <span>{selectedSub.personalInfo.dob || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Gender</label>
                    <span>{selectedSub.personalInfo.gender || '-'}</span>
                  </div>
                  <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                    <label>Address</label>
                    <span>{selectedSub.personalInfo.address || '-'}</span>
                  </div>
                </div>
              </div>

              {/* Educational Info */}
              <div className="detail-section">
                <h4>Educational Info</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Highest Qualification</label>
                    <span>{selectedSub.educationalInfo.highestQualification || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>College / University</label>
                    <span>{selectedSub.educationalInfo.college || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Year of Passing</label>
                    <span>{selectedSub.educationalInfo.passingYear || '-'}</span>
                  </div>
                </div>
              </div>

              {/* Course Info */}
              <div className="detail-section">
                <h4>Course Info</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Program Name</label>
                    <span>{selectedSub.courseInfo.programName || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>IELTS Exam</label>
                    <span style={{ textTransform: 'uppercase' }}>{selectedSub.courseInfo.ielts || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Registration Date</label>
                    <span>{selectedSub.courseInfo.registrationDate || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Internship Interest</label>
                    <span style={{ textTransform: 'uppercase' }}>{selectedSub.courseInfo.internship || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Placement Assistance</label>
                    <span style={{ textTransform: 'uppercase' }}>{selectedSub.courseInfo.placement || '-'}</span>
                  </div>
                </div>
              </div>

              {/* Document Proofs */}
              <div className="detail-section">
                <h4>Uploaded Proofs</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>ID Proof (Aadhaar / Licence / Other)</label>
                    <div className="mt-4">
                      {selectedSub.documents.proofDoc ? (
                        <a 
                          href={selectedSub.documents.proofDoc} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="btn btn-secondary" 
                          style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}
                        >
                          📄 Open ID Proof File
                        </a>
                      ) : (
                        'No file uploaded'
                      )}
                    </div>
                  </div>
                  <div className="detail-item">
                    <label>Qualification Proof</label>
                    <div className="mt-4">
                      {selectedSub.documents.qualificationDoc ? (
                        <a 
                          href={selectedSub.documents.qualificationDoc} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="btn btn-secondary" 
                          style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}
                        >
                          📄 Open Qual Proof File
                        </a>
                      ) : (
                        'No file uploaded'
                      )}
                    </div>
                  </div>
                </div>
              </div>

            </div>
            <div className="modal-footer">
              <div className="detail-item">
                <label>Current Status</label>
                <span className={`badge ${selectedSub.status === 'Approved' ? 'badge-approved' : selectedSub.status === 'Rejected' ? 'badge-rejected' : 'badge-pending'}`}>
                  {selectedSub.status}
                </span>
              </div>
              <div className="status-actions">
                <button 
                  className="btn btn-secondary" 
                  onClick={() => updateStatus('Pending')} 
                  style={{ backgroundColor: '#f0f4f8' }}
                >
                  Set Pending
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={() => updateStatus('Approved')} 
                  style={{ backgroundColor: 'var(--success)' }}
                >
                  Approve
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={() => updateStatus('Rejected')} 
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
