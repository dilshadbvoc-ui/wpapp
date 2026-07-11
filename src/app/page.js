'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function StudentAppPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  // Login Credentials State
  const [loginCreds, setLoginCreds] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  // Form Fields State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    dob: '',
    email: '',
    gender: '',
    address: '',
    highestQualification: '',
    college: '',
    passingYear: '',
    programName: '',
    registrationDate: '',
    ielts: 'no',
    internship: 'interested',
    placement: 'interested',
    paymentMode: '',
    paymentDate: ''
  });

  // Files State
  const [proofDoc, setProofDoc] = useState(null);
  const [qualificationDoc, setQualificationDoc] = useState(null);

  // Input Validation Error States
  const [errors, setErrors] = useState({});

  const formRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear validation error when typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleRadioChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e, fileType) => {
    const file = e.target.files[0] || null;
    if (fileType === 'proofDoc') {
      setProofDoc(file);
    } else if (fileType === 'qualificationDoc') {
      setQualificationDoc(file);
    }
  };

  const validateStep = (step) => {
    const newErrors = {};
    let stepValid = true;

    if (step === 1) {
      if (!formData.name.trim()) {
        newErrors.name = 'Name is required.';
        stepValid = false;
      }
      if (!formData.phone.trim()) {
        newErrors.phone = 'Phone number is required.';
        stepValid = false;
      } else if (!/^[0-9+\-\s]{8,15}$/.test(formData.phone)) {
        newErrors.phone = 'Valid phone number is required.';
        stepValid = false;
      }
      if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Invalid email address.';
        stepValid = false;
      }
    } else if (step === 2) {
      if (formData.passingYear && !/^(19|20)\d{2}$/.test(formData.passingYear)) {
        newErrors.passingYear = 'Enter a valid 4-digit year.';
        stepValid = false;
      }
    }

    setErrors(newErrors);
    return stepValid;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  // Called ONLY when the Submit button is explicitly clicked on step 4.
  // The <form> has no onSubmit handler so the browser can never trigger
  // this via Enter key or any other implicit mechanism.
  const handleSubmit = async () => {
    if (!validateStep(4)) return;

    setIsSubmitting(true);

    const submissionData = new FormData();
    Object.keys(formData).forEach(key => {
      submissionData.append(key, formData[key]);
    });
    if (proofDoc) submissionData.append('proofDoc', proofDoc);
    if (qualificationDoc) submissionData.append('qualificationDoc', qualificationDoc);

    try {
      const response = await fetch('/api/apply', {
        method: 'POST',
        body: submissionData
      });

      const result = await response.json();
      if (response.ok && result.success) {
        setIsSubmitted(true);
      } else {
        alert('Submission failed: ' + (result.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Network error, please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      dob: '',
      email: '',
      gender: '',
      address: '',
      highestQualification: '',
      college: '',
      passingYear: '',
      programName: '',
      registrationDate: '',
      ielts: 'no',
      internship: 'interested',
      placement: 'interested'
    });
    setProofDoc(null);
    setQualificationDoc(null);
    setErrors({});
    setCurrentStep(1);
    setIsSubmitted(false);
  };

  // Login handler
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (loginCreds.username === 'admin' && loginCreds.password === 'wpadmin123') {
      sessionStorage.setItem('adminToken', 'true');
      setIsLoginOpen(false);
      router.push('/admin');
    } else {
      setLoginError('Invalid username or password.');
    }
  };

  return (
    <div>
      <header>
        <div className="logo-container">
          <img src="/logo.png" alt="World Passport Logo" />
        </div>
        <button 
          type="button" 
          className="btn btn-secondary" 
          onClick={() => {
            setLoginError('');
            setLoginCreds({ username: '', password: '' });
            setIsLoginOpen(true);
          }}
          style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}
        >
          🔑 Admin Login
        </button>
      </header>

      <main className="container">
        {!isSubmitted ? (
          <>
            {/* Steps Tracker */}
            <div className="steps-tracker">
              <div className={`step-indicator ${currentStep === 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}>1</div>
              <div className={`step-indicator ${currentStep === 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}>2</div>
              <div className={`step-indicator ${currentStep === 3 ? 'active' : ''} ${currentStep > 3 ? 'completed' : ''}`}>3</div>
              <div className={`step-indicator ${currentStep === 4 ? 'active' : ''} ${currentStep > 4 ? 'completed' : ''}`}>4</div>
            </div>

            {/* Form Card */}
            <div className="card">
              <form
                ref={formRef}
                onSubmit={(e) => e.preventDefault()}
                onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
              >
                
                {/* STEP 1: Personal Details */}
                {currentStep === 1 && (
                  <div className="form-step active">
                    <h2 className="card-title">Personal Details</h2>
                    <div className="form-grid">
                      <div className="form-group">
                        <label htmlFor="name">Full Name <span className="required-asterisk">*</span></label>
                        <input 
                          type="text" 
                          id="name" 
                          name="name" 
                          value={formData.name}
                          onChange={handleInputChange}
                          required 
                          className={errors.name ? 'user-invalid-fallback' : ''}
                          placeholder="John Doe" 
                        />
                        {errors.name && <span className="error-msg" style={{display: 'block'}}>❌ {errors.name}</span>}
                      </div>

                      <div className="form-group">
                        <label htmlFor="phone">Phone Number <span className="required-asterisk">*</span></label>
                        <input 
                          type="tel" 
                          id="phone" 
                          name="phone" 
                          value={formData.phone}
                          onChange={handleInputChange}
                          required 
                          className={errors.phone ? 'user-invalid-fallback' : ''}
                          placeholder="+1 234 567 890" 
                        />
                        {errors.phone && <span className="error-msg" style={{display: 'block'}}>❌ {errors.phone}</span>}
                      </div>

                      <div className="form-group">
                        <label htmlFor="dob">Date of Birth</label>
                        <input 
                          type="date" 
                          id="dob" 
                          name="dob" 
                          value={formData.dob}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input 
                          type="email" 
                          id="email" 
                          name="email" 
                          value={formData.email}
                          onChange={handleInputChange}
                          className={errors.email ? 'user-invalid-fallback' : ''}
                          placeholder="example@domain.com" 
                        />
                        {errors.email && <span className="error-msg" style={{display: 'block'}}>❌ {errors.email}</span>}
                      </div>

                      <div className="form-group">
                        <label htmlFor="gender">Gender</label>
                        <select 
                          id="gender" 
                          name="gender" 
                          value={formData.gender}
                          onChange={handleInputChange}
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div className="form-group form-group-full">
                        <label htmlFor="address">Address</label>
                        <textarea 
                          id="address" 
                          name="address" 
                          value={formData.address}
                          onChange={handleInputChange}
                          rows="3" 
                          placeholder="123 Main Street, City, Country"
                        ></textarea>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: Educational Info */}
                {currentStep === 2 && (
                  <div className="form-step active">
                    <h2 className="card-title">Educational Info</h2>
                    <div className="form-grid">
                      <div className="form-group">
                        <label htmlFor="highestQualification">Highest Qualification</label>
                        <input 
                          type="text" 
                          id="highestQualification" 
                          name="highestQualification" 
                          value={formData.highestQualification}
                          onChange={handleInputChange}
                          placeholder="e.g. Bachelor of Science" 
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="college">College / University</label>
                        <input 
                          type="text" 
                          id="college" 
                          name="college" 
                          value={formData.college}
                          onChange={handleInputChange}
                          placeholder="e.g. Oxford University" 
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="passingYear">Year of Passing</label>
                        <input 
                          type="text" 
                          id="passingYear" 
                          name="passingYear" 
                          value={formData.passingYear}
                          onChange={handleInputChange}
                          className={errors.passingYear ? 'user-invalid-fallback' : ''}
                          placeholder="e.g. 2024" 
                        />
                        {errors.passingYear && <span className="error-msg" style={{display: 'block'}}>❌ {errors.passingYear}</span>}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: Course Info */}
                {currentStep === 3 && (
                  <div className="form-step active">
                    <h2 className="card-title">Course Info</h2>
                    <div className="form-grid">
                      <div className="form-group">
                        <label htmlFor="programName">Program Name</label>
                        <input 
                          type="text" 
                          id="programName" 
                          name="programName" 
                          value={formData.programName}
                          onChange={handleInputChange}
                          placeholder="e.g. MBA, MS in Computer Science" 
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="registrationDate">Registration Date</label>
                        <input 
                          type="date" 
                          id="registrationDate" 
                          name="registrationDate" 
                          value={formData.registrationDate}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div className="form-group">
                        <label>IELTS Coaching Needed?</label>
                        <div className="radio-group">
                          <label className="radio-option">
                            <input 
                              type="radio" 
                              name="ielts" 
                              value="interested" 
                              checked={formData.ielts === 'interested'}
                              onChange={() => handleRadioChange('ielts', 'interested')}
                            /> Interested
                          </label>
                          <label className="radio-option">
                            <input 
                              type="radio" 
                              name="ielts" 
                              value="not_interested" 
                              checked={formData.ielts === 'not_interested'}
                              onChange={() => handleRadioChange('ielts', 'not_interested')}
                            /> Not Interested
                          </label>
                        </div>
                      </div>

                      <div className="form-group">
                        <label>Interested in Internship?</label>
                        <div className="radio-group">
                          <label className="radio-option">
                            <input 
                              type="radio" 
                              name="internship" 
                              value="interested" 
                              checked={formData.internship === 'interested'}
                              onChange={() => handleRadioChange('internship', 'interested')}
                            /> Interested
                          </label>
                          <label className="radio-option">
                            <input 
                              type="radio" 
                              name="internship" 
                              value="not" 
                              checked={formData.internship === 'not'}
                              onChange={() => handleRadioChange('internship', 'not')}
                            /> Not Interested
                          </label>
                        </div>
                      </div>

                      <div className="form-group form-group-full">
                        <label>Interested in Placement Assistance?</label>
                        <div className="radio-group">
                          <label className="radio-option">
                            <input 
                              type="radio" 
                              name="placement" 
                              value="interested" 
                              checked={formData.placement === 'interested'}
                              onChange={() => handleRadioChange('placement', 'interested')}
                            /> Interested
                          </label>
                          <label className="radio-option">
                            <input 
                              type="radio" 
                              name="placement" 
                              value="not" 
                              checked={formData.placement === 'not'}
                              onChange={() => handleRadioChange('placement', 'not')}
                            /> Not Interested
                          </label>
                        </div>
                      </div>

                      {/* Payment Info */}
                      <div className="form-group">
                        <label>Payment Mode</label>
                        <select
                          name="paymentMode"
                          value={formData.paymentMode}
                          onChange={handleInputChange}
                        >
                          <option value="">-- Select Mode --</option>
                          <option value="cash">Cash</option>
                          <option value="upi">UPI</option>
                          <option value="bank_transfer">Bank Transfer</option>
                          <option value="cheque">Cheque</option>
                          <option value="card">Card</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Payment Date</label>
                        <input
                          type="date"
                          name="paymentDate"
                          value={formData.paymentDate}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4: Proof & Documents */}
                {currentStep === 4 && (
                  <div className="form-step active">
                    <h2 className="card-title">Proof & Documents</h2>
                    <div className="form-grid">
                      <div className="form-group form-group-full">
                        <label>Identity Proof (Aadhaar / Licence / Other)</label>
                        <div className="file-upload-box" style={{ borderColor: proofDoc ? 'var(--success)' : '' }}>
                          <span className="file-icon">🪪</span>
                          <span className="file-upload-text">Drag and drop or <strong>browse file</strong></span>
                          <input 
                            type="file" 
                            id="proofDoc" 
                            name="proofDoc" 
                            accept=".pdf,.png,.jpg,.jpeg" 
                            onChange={(e) => handleFileChange(e, 'proofDoc')}
                          />
                          {proofDoc && <div className="file-name-preview" style={{display: 'block'}}>Selected: {proofDoc.name}</div>}
                        </div>
                      </div>

                      <div className="form-group form-group-full">
                        <label>Qualification Proof</label>
                        <div className="file-upload-box" style={{ borderColor: qualificationDoc ? 'var(--success)' : '' }}>
                          <span className="file-icon">🎓</span>
                          <span className="file-upload-text">Drag and drop or <strong>browse file</strong></span>
                          <input 
                            type="file" 
                            id="qualificationDoc" 
                            name="qualificationDoc" 
                            accept=".pdf,.png,.jpg,.jpeg"
                            onChange={(e) => handleFileChange(e, 'qualificationDoc')}
                          />
                          {qualificationDoc && <div className="file-name-preview" style={{display: 'block'}}>Selected: {qualificationDoc.name}</div>}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="form-navigation">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={handleBack} 
                    disabled={currentStep === 1 || isSubmitting}
                  >
                    Back
                  </button>
                  {currentStep < 4 ? (
                    <button 
                      type="button" 
                      className="btn btn-primary" 
                      onClick={handleNext}
                    >
                      Next
                    </button>
                  ) : (
                    <button 
                      type="button" 
                      className="btn btn-primary"
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Application 🚀'}
                    </button>
                  )}
                </div>

              </form>
            </div>
          </>
        ) : (
          /* Success Screen */
          <div className="card success-card">
            <div className="success-icon">✓</div>
            <h2 className="card-title text-center">Registration Submitted!</h2>
            <p>Thank you for registering with World Passport. Your application has been logged and is being reviewed by our administration team.</p>
            <button type="button" className="btn btn-primary" onClick={resetForm} style={{ margin: '0 auto' }}>
              Submit Another Application
            </button>
          </div>
        )}
      </main>

      {/* Admin Login Modal */}
      {isLoginOpen && (
        <div className="modal active">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>Admin Authorization</h3>
              <button type="button" className="close-btn" onClick={() => setIsLoginOpen(false)}>×</button>
            </div>
            <form onSubmit={handleLoginSubmit}>
              <div className="modal-body" style={{ padding: '1.5rem' }}>
                {loginError && (
                  <div style={{ color: 'var(--accent)', fontSize: '0.85rem', marginBottom: '1rem', fontWeight: '600' }}>
                    ❌ {loginError}
                  </div>
                )}
                <div className="form-group" style={{ marginBottom: '1.2rem' }}>
                  <label htmlFor="username">Username</label>
                  <input 
                    type="text" 
                    id="username" 
                    value={loginCreds.username}
                    onChange={(e) => setLoginCreds(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="Enter username" 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <input 
                    type="password" 
                    id="password" 
                    value={loginCreds.password}
                    onChange={(e) => setLoginCreds(prev => ({ ...prev, password: e.target.value }))}
                    placeholder="Enter password" 
                    required 
                  />
                </div>
              </div>
              <div className="modal-footer" style={{ padding: '1rem 1.5rem', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary">Log In</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
