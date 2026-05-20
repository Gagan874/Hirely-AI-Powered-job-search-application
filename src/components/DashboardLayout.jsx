import { useState } from 'react';
import { 
  LayoutDashboard, 
  User, 
  FileText, 
  Briefcase, 
  Settings, 
  Plus, 
  Trash2, 
  ArrowRight, 
  Calendar, 
  Search, 
  Check, 
  Download, 
  LogOut,
  Sun,
  Moon,
  Award,
  FolderGit2,
  Upload,
  X,
  FileCheck,
  AlertCircle
} from 'lucide-react';

export default function DashboardLayout({ 
  view, 
  setView, 
  setUser, 
  profile, 
  setProfile, 
  workExperience, 
  setWorkExperience, 
  education, 
  setEducation, 
  projects,
  setProjects,
  achievements,
  setAchievements,
  showToast,
  darkMode,
  setDarkMode,
  onSave
}) {
  const [jobSearchQuery, setJobSearchQuery] = useState('');
  const [appliedJobIds, setAppliedJobIds] = useState([]);

  // External Resume ATS Scanner States
  const [scanFile, setScanFile] = useState(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [scanError, setScanError] = useState('');

  const parsePDF = async (file) => {
    return new Promise((resolve, reject) => {
      if (!window.pdfjsLib) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js';
        script.onload = () => {
          const workerScript = document.createElement('script');
          workerScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
          workerScript.onload = () => {
            extractText(file, resolve, reject);
          };
          workerScript.onerror = () => reject(new Error('Failed to load PDF worker.'));
          document.body.appendChild(workerScript);
        };
        script.onerror = () => reject(new Error('Failed to load PDF library.'));
        document.body.appendChild(script);
      } else {
        extractText(file, resolve, reject);
      }
    });
  };

  const extractText = (file, resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const buffer = e.target.result;
        const pdfjsLib = window.pdfjsLib;
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
        
        const loadingTask = pdfjsLib.getDocument({ data: buffer });
        const pdf = await loadingTask.promise;
        let fullText = '';
        
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map(item => item.str).join(' ');
          fullText += pageText + '\n';
        }
        resolve(fullText);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  };

  const handleExternalResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      setScanError('Please select a PDF document only.');
      showToast('Invalid File Type', 'Only PDF files are supported for resume scanning.');
      return;
    }

    setScanFile(file);
    setScanLoading(true);
    setScanError('');
    setScanResult(null);
    showToast('Processing File', 'Extracting text and analyzing PDF contents...');

    try {
      const extractedText = await parsePDF(file);
      
      let score = 0;
      const checks = {
        email: false,
        phone: false,
        linkedin: false,
        github: false,
        summary: false,
        experience: false,
        education: false,
        skills: false,
        projects: false,
      };
      
      const lowercaseText = extractedText.toLowerCase();
      
      // 1. Email check
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
      if (emailRegex.test(extractedText)) {
        checks.email = true;
        score += 15;
      }
      
      // 2. Phone check
      const phoneRegex = /(\+?\d{1,4}[-.\s]??)?(\(?\d{2,4}\)?[-.\s]??)?\d{3,4}[-.\s]??\d{3,4}/;
      if (phoneRegex.test(extractedText)) {
        checks.phone = true;
        score += 15;
      }
      
      // 3. LinkedIn check
      if (lowercaseText.includes('linkedin.com')) {
        checks.linkedin = true;
        score += 10;
      }
      
      // 4. GitHub check
      if (lowercaseText.includes('github.com')) {
        checks.github = true;
        score += 10;
      }
      
      // 5. Summary / Objective check
      if (
        lowercaseText.includes('summary') || 
        lowercaseText.includes('objective') || 
        lowercaseText.includes('profile') || 
        lowercaseText.includes('about me')
      ) {
        checks.summary = true;
        score += 10;
      }
      
      // 6. Experience check
      if (
        lowercaseText.includes('experience') || 
        lowercaseText.includes('history') || 
        lowercaseText.includes('employment') || 
        lowercaseText.includes('work')
      ) {
        checks.experience = true;
        score += 15;
      }
      
      // 7. Education check
      if (
        lowercaseText.includes('education') || 
        lowercaseText.includes('degree') || 
        lowercaseText.includes('university') || 
        lowercaseText.includes('college') ||
        lowercaseText.includes('school')
      ) {
        checks.education = true;
        score += 15;
      }
      
      // 8. Skills check
      if (
        lowercaseText.includes('skills') || 
        lowercaseText.includes('technologies') || 
        lowercaseText.includes('expertise') || 
        lowercaseText.includes('tools')
      ) {
        checks.skills = true;
        score += 5;
      }
      
      // 9. Projects check
      if (
        lowercaseText.includes('projects') || 
        lowercaseText.includes('achievements') || 
        lowercaseText.includes('publications')
      ) {
        checks.projects = true;
        score += 5;
      }
      
      setScanResult({
        fileName: file.name,
        fileSize: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
        score,
        checks,
        previewText: extractedText.substring(0, 800) + (extractedText.length > 800 ? '...' : '')
      });
      
      showToast('Scan Complete', `ATS score calculated successfully: ${score}%`);
    } catch (err) {
      console.error(err);
      setScanError('Failed to parse PDF document. Ensure the file is not corrupted or password-protected.');
      showToast('Scan Failed', 'An error occurred while parsing the PDF.');
    } finally {
      setScanLoading(false);
    }
  };

  const handleClearScan = () => {
    setScanFile(null);
    setScanResult(null);
    setScanError('');
  };

  // Calculate ATS Compatibility Score dynamically
  const calculateATS = () => {
    let score = 0;
    
    // Photo Uploaded: +10%
    if (profile.photo) score += 10;
    
    // Professional Summary length > 50 chars: +10%
    if (profile.summary && profile.summary.trim().length > 50) score += 10;

    // LinkedIn URL present: +10%
    if (profile.linkedin && profile.linkedin.trim() !== '') score += 10;

    // GitHub URL present: +10%
    if (profile.github && profile.github.trim() !== '') score += 10;
    
    // At least 1 Work Experience item: +20%
    if (workExperience.length > 0) score += 20;
    
    // At least 1 Education item: +20%
    if (education.length > 0) score += 20;
    
    // At least 1 Project Work item: +10%
    if (projects && projects.length > 0) score += 10;
    
    // At least 1 Achievement item: +10%
    if (achievements && achievements.length > 0) score += 10;
    
    return score;
  };

  const atsScore = calculateATS();

  // Navigation Items
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'resume', label: 'Resume Builder', icon: FileText },
    { id: 'ats-scan', label: 'ATS Scanner', icon: FileCheck },
    { id: 'jobs', label: 'Job Search', icon: Briefcase },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Picture Upload Handlers
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast('File Too Large', 'Please select an image smaller than 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setProfile({ ...profile, photo: event.target.result });
        showToast('Photo Uploaded', 'Your profile picture has been updated.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setProfile({ ...profile, photo: null });
    showToast('Photo Removed', 'Profile picture was removed.');
  };

  // Dynamic Add / Delete handlers for Experience
  const handleAddExperience = () => {
    const newExp = {
      id: Date.now().toString(),
      company: '',
      role: '',
      startDate: '',
      endDate: '',
      description: ''
    };
    setWorkExperience([...workExperience, newExp]);
    showToast('Experience Added', 'Fill in your work details below.');
  };

  const handleUpdateExperience = (id, field, value) => {
    const updated = workExperience.map(exp => {
      if (exp.id === id) {
        return { ...exp, [field]: value };
      }
      return exp;
    });
    setWorkExperience(updated);
  };

  const handleDeleteExperience = (id) => {
    setWorkExperience(workExperience.filter(exp => exp.id !== id));
    showToast('Experience Deleted', 'The work block was removed.');
  };

  // Dynamic Add / Delete handlers for Education
  const handleAddEducation = () => {
    const newEdu = {
      id: Date.now().toString(),
      institution: '',
      degree: '',
      startDate: '',
      endDate: '',
      coursesDone: ''
    };
    setEducation([...education, newEdu]);
    showToast('Education Added', 'Fill in your academic details below.');
  };

  const handleUpdateEducation = (id, field, value) => {
    const updated = education.map(edu => {
      if (edu.id === id) {
        return { ...edu, [field]: value };
      }
      return edu;
    });
    setEducation(updated);
  };

  const handleDeleteEducation = (id) => {
    setEducation(education.filter(edu => edu.id !== id));
    showToast('Education Deleted', 'The academic block was removed.');
  };

  // Dynamic Add / Delete handlers for Projects
  const handleAddProject = () => {
    const newProj = {
      id: Date.now().toString(),
      title: '',
      technologies: '',
      startDate: '',
      endDate: '',
      description: ''
    };
    setProjects([...projects, newProj]);
    showToast('Project Added', 'Fill in your project details below.');
  };

  const handleUpdateProject = (id, field, value) => {
    const updated = projects.map(proj => {
      if (proj.id === id) {
        return { ...proj, [field]: value };
      }
      return proj;
    });
    setProjects(updated);
  };

  const handleDeleteProject = (id) => {
    setProjects(projects.filter(proj => proj.id !== id));
    showToast('Project Deleted', 'The project block was removed.');
  };

  // Dynamic Add / Delete handlers for Achievements
  const handleAddAchievement = () => {
    const newAch = {
      id: Date.now().toString(),
      title: '',
      issuer: '',
      date: '',
      description: ''
    };
    setAchievements([...achievements, newAch]);
    showToast('Achievement Added', 'Fill in your achievement details below.');
  };

  const handleUpdateAchievement = (id, field, value) => {
    const updated = achievements.map(ach => {
      if (ach.id === id) {
        return { ...ach, [field]: value };
      }
      return ach;
    });
    setAchievements(updated);
  };

  const handleDeleteAchievement = (id) => {
    setAchievements(achievements.filter(ach => ach.id !== id));
    showToast('Achievement Deleted', 'The achievement block was removed.');
  };

  const handlePersonalChange = (field, value) => {
    setProfile({ ...profile, [field]: value });
  };

  // Mock Job Database using Indian Rupees (₹)
  const mockJobs = [
    {
      id: '1',
      role: 'AI Integration Developer',
      company: 'Hirely AI',
      location: 'Bengaluru / Remote',
      salary: '₹8,50,000 - ₹11,00,000',
      tags: ['React', 'AI', 'Python', 'LLM']
    },
    {
      id: '2',
      role: 'Frontend Engineer (React)',
      company: 'TechCorp Solutions',
      location: 'Bengaluru, KA',
      salary: '₹7,00,000 - ₹9,50,000',
      tags: ['React', 'CSS', 'JavaScript', 'SPA']
    },
    {
      id: '3',
      role: 'Full Stack Web Developer',
      company: 'SaaSify Inc.',
      location: 'Remote',
      salary: '₹9,00,000 - ₹12,50,000',
      tags: ['React', 'Node.js', 'PostgreSQL', 'Vanilla CSS']
    },
    {
      id: '4',
      role: 'Junior UI/UX Engineer',
      company: 'DesignHub Studios',
      location: 'Hybrid (Bengaluru)',
      salary: '₹5,00,000 - ₹7,00,000',
      tags: ['HTML5', 'Vanilla CSS', 'Figma', 'React']
    },
    {
      id: '5',
      role: 'Generative AI Developer',
      company: 'DeepInnovations Labs',
      location: 'Remote',
      salary: '₹11,00,000 - ₹14,50,000',
      tags: ['Python', 'PyTorch', 'AI Agents', 'React']
    }
  ];

  const handleApplyJob = (jobId, role) => {
    if (appliedJobIds.includes(jobId)) return;
    setAppliedJobIds([...appliedJobIds, jobId]);
    showToast('Application Sent', `Successfully applied for ${role}!`);
  };

  const filteredJobs = mockJobs.filter(job => 
    job.role.toLowerCase().includes(jobSearchQuery.toLowerCase()) ||
    job.company.toLowerCase().includes(jobSearchQuery.toLowerCase()) ||
    job.tags.some(tag => tag.toLowerCase().includes(jobSearchQuery.toLowerCase()))
  );

  const handlePrintResume = () => {
    window.print();
  };

  const handleSignOut = () => {
    setUser(null);
    setView('landing');
    showToast('Signed Out', 'You have successfully logged out.');
  };

  const handleResetData = () => {
    const defaultProfile = {
      firstName: 'gagan',
      lastName: 'sandesh',
      email: 'mr.gagansandesh@gmail.com',
      phone: '07892607984',
      summary: 'A passionate developer with experience in building web applications.',
      dob: '1999-08-15',
      gender: 'Male',
      photo: null,
      linkedin: 'https://linkedin.com/in/gagansandesh',
      github: 'https://github.com/gagansandesh'
    };
    const defaultEdu = [
      {
        id: 'default',
        institution: 'CMRIT',
        degree: "Master's",
        startDate: 'December, 2024',
        endDate: 'April, 2026',
        coursesDone: 'Advanced Web Development, Database Management Systems, Software Engineering'
      }
    ];
    const defaultProj = [
      {
        id: 'default-proj-1',
        title: 'Hirely AI Recruiter Platform',
        technologies: 'React, Node.js, OpenAI API',
        startDate: 'January, 2025',
        endDate: 'Present',
        description: 'Designed and developed a premium job search and automated resume builder system. Implemented state management, custom responsive layout grids, and dynamic completion formulas.'
      }
    ];
    const defaultAch = [
      {
        id: 'default-ach-1',
        title: 'First Place - National AI Hackathon 2025',
        issuer: 'OpenTech Foundation',
        date: 'March, 2025',
        description: 'Awarded top honors for designing an autonomous developer agent with smart planning interfaces.'
      }
    ];

    setProfile(defaultProfile);
    setWorkExperience([]);
    setEducation(defaultEdu);
    setProjects(defaultProj);
    setAchievements(defaultAch);

    // Save defaults to localStorage
    localStorage.setItem('hirely_profile', JSON.stringify(defaultProfile));
    localStorage.setItem('hirely_workExperience', JSON.stringify([]));
    localStorage.setItem('hirely_education', JSON.stringify(defaultEdu));
    localStorage.setItem('hirely_projects', JSON.stringify(defaultProj));
    localStorage.setItem('hirely_achievements', JSON.stringify(defaultAch));

    showToast('Data Reset', 'Default profile data was restored.');
  };

  // SVG Circular progress gauge builder for ATS compatibility
  const renderATSGauge = (score) => {
    const radius = 60;
    const stroke = 8;
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (score / 100) * circumference;
    
    let strokeColor = "#ef4444"; 
    let textClass = "ats-red";
    if (score >= 80) {
      strokeColor = "#22c55e"; 
      textClass = "ats-green";
    } else if (score >= 50) {
      strokeColor = "#eab308"; 
      textClass = "ats-yellow";
    }

    return (
      <div className="ats-gauge-card">
        <div className="ats-gauge-visual">
          <svg height={radius * 2} width={radius * 2} className="ats-svg">
            <circle
              stroke="var(--border-color)"
              fill="transparent"
              strokeWidth={stroke}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            <circle
              stroke={strokeColor}
              fill="transparent"
              strokeWidth={stroke}
              strokeDasharray={circumference + ' ' + circumference}
              style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.6s ease' }}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
          </svg>
          <div className={`ats-gauge-percentage ${textClass}`}>
            {score}%
          </div>
        </div>
        <div className="ats-gauge-info">
          <h4 style={{ fontWeight: 700, fontSize: '1.1rem' }}>ATS Compatibility Index</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Your real-time compatibility score evaluates CV structure. Complete your summary, projects, and upload a profile image to achieve maximum ATS ranking.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className={`dashboard-container ${darkMode ? 'dark-theme' : ''}`}>
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-wrapper">
            <svg className="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 20h18L12 4z" fill="currentColor" fillOpacity="0.1" />
              <path d="M12 4v16" />
            </svg>
            <span>Hirely</span>
          </div>
        </div>

        <nav className="sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`sidebar-item ${view === item.id ? 'active' : ''}`}
                onClick={() => setView(item.id)}
              >
                <Icon className="sidebar-item-icon" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button 
            className="btn-outline" 
            onClick={() => setDarkMode(!darkMode)}
            title="Toggle Theme"
            style={{ padding: '8px 12px' }}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button 
            className="btn-outline" 
            onClick={handleSignOut}
            title="Log Out"
            style={{ padding: '8px 12px', color: '#ef4444' }}
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="main-content">
        {/* Top Navbar */}
        <header className="top-navbar">
          <button className="user-avatar-btn" onClick={() => setView('profile')}>
            <img 
              className="avatar-image" 
              src={profile.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100&h=100"} 
              alt="gagan avatar" 
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `https://ui-avatars.com/api/?name=${profile.firstName}+${profile.lastName}&background=6d7f95&color=fff`;
              }}
            />
          </button>
        </header>

        {/* Dynamic Inner Dashboard Page Content */}
        <div className="dashboard-content">
          
          {/* ========================================================================= */}
          {/* 1. OVERVIEW SCREEN                                                        */}
          {/* ========================================================================= */}
          {view === 'overview' && (
            <div className="dashboard-grid">
              
              {/* Greeting Card */}
              <div className="card card-welcome">
                <div className="card-title-group">
                  <h3>Welcome back, {profile.firstName || 'gagan'}!</h3>
                </div>
                <p>
                  This is your command center. Let's get started on finding
                  your next career opportunity.
                </p>
              </div>

              {/* Complete Your Profile Card */}
              <div className="card card-profile-completion">
                <div className="card-title-group">
                  <h3>ATS Strength Meter</h3>
                  <div className="card-icon-wrapper">
                    <User size={20} />
                  </div>
                </div>
                <div className="card-big-number">{atsScore}% Score</div>
                <p>
                  A complete resume layout matching the AI scorecard boosts
                  your interview discovery metrics dynamically.
                </p>
                <button className="card-footer-action" onClick={() => setView('profile')}>
                  Finish Profile <ArrowRight size={16} />
                </button>
              </div>

              {/* Job Suggestions Card */}
              <div className="card card-job-suggestions">
                <div className="card-title-group">
                  <h3>Job Suggestions</h3>
                  <div className="card-icon-wrapper">
                    <Briefcase size={20} />
                  </div>
                </div>
                <div className="card-big-number">5 New Suggestions</div>
                <p>
                  Based on your updated profile and compiled resume skills. Check
                  out matches built tailored for you.
                </p>
                <button className="card-footer-action" onClick={() => setView('jobs')}>
                  View Jobs <ArrowRight size={16} />
                </button>
              </div>

            </div>
          )}

          {/* ========================================================================= */}
          {/* 2. PROFILE SECTION SCREEN                                                  */}
          {/* ========================================================================= */}
          {view === 'profile' && (
            <div className="profile-container">
              
              {/* Profile Card Header & Picture Upload */}
              <div className="profile-section-card">
                <div className="profile-section-header">
                  <h2>Your Profile</h2>
                  <p>This information will be used to generate your resume and suggest jobs.</p>
                </div>
                
                {/* Profile Picture Uploader Row */}
                <h3 style={{ marginBottom: '16px' }}>Profile Picture</h3>
                <div className="photo-upload-row">
                  <div className="profile-photo-preview-circle">
                    <img 
                      src={profile.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100&h=100"} 
                      alt="avatar large" 
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://ui-avatars.com/api/?name=${profile.firstName}+${profile.lastName}&background=6d7f95&color=fff`;
                      }}
                    />
                  </div>
                  <div className="photo-upload-controls">
                    <label className="btn-primary" style={{ cursor: 'pointer', padding: '10px 16px', fontSize: '0.85rem' }}>
                      <Upload size={16} /> Choose Image
                      <input 
                        type="file" 
                        accept="image/*" 
                        style={{ display: 'none' }} 
                        onChange={handlePhotoUpload}
                      />
                    </label>
                    {profile.photo && (
                      <button className="btn-outline" onClick={handleRemovePhoto} style={{ padding: '10px 16px', fontSize: '0.85rem', color: '#ef4444', borderColor: '#fca5a5' }}>
                        <X size={16} /> Remove
                      </button>
                    )}
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                      Accepts PNG, JPG, or GIF formats. Maximum file size allowed is 2MB.
                    </p>
                  </div>
                </div>

                <div style={{ height: '32px' }}></div>

                {/* Personal Details */}
                <h3 style={{ marginBottom: '20px' }}>Personal Details</h3>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="firstName">First Name</label>
                    <input 
                      id="firstName"
                      type="text" 
                      className="form-input" 
                      value={profile.firstName} 
                      onChange={(e) => handlePersonalChange('firstName', e.target.value)} 
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label" htmlFor="lastName">Last Name</label>
                    <input 
                      id="lastName"
                      type="text" 
                      className="form-input" 
                      value={profile.lastName} 
                      onChange={(e) => handlePersonalChange('lastName', e.target.value)} 
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="email">Email</label>
                    <input 
                      id="email"
                      type="email" 
                      className="form-input" 
                      value={profile.email} 
                      onChange={(e) => handlePersonalChange('email', e.target.value)} 
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="phone">Phone</label>
                    <input 
                      id="phone"
                      type="text" 
                      className="form-input" 
                      value={profile.phone} 
                      onChange={(e) => handlePersonalChange('phone', e.target.value)} 
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="dob">Date of Birth (DOB)</label>
                    <div className="date-input-wrapper">
                      <input 
                        id="dob"
                        type="date" 
                        className="form-input" 
                        value={profile.dob} 
                        onChange={(e) => handlePersonalChange('dob', e.target.value)} 
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="gender">Gender</label>
                    <select 
                      id="gender"
                      className="form-input"
                      value={profile.gender}
                      onChange={(e) => handlePersonalChange('gender', e.target.value)}
                      style={{ paddingRight: '24px' }}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="linkedin">LinkedIn Profile URL</label>
                    <input 
                      id="linkedin"
                      type="url" 
                      className="form-input" 
                      placeholder="https://linkedin.com/in/username"
                      value={profile.linkedin || ''} 
                      onChange={(e) => handlePersonalChange('linkedin', e.target.value)} 
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="github">GitHub Profile URL</label>
                    <input 
                      id="github"
                      type="url" 
                      className="form-input" 
                      placeholder="https://github.com/username"
                      value={profile.github || ''} 
                      onChange={(e) => handlePersonalChange('github', e.target.value)} 
                    />
                  </div>

                  <div className="form-group form-grid-full">
                    <label className="form-label" htmlFor="summary">Professional Summary</label>
                    <textarea 
                      id="summary"
                      className="form-input profile-textarea" 
                      value={profile.summary} 
                      onChange={(e) => handlePersonalChange('summary', e.target.value)}
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Project Work Done Section */}
              <div className="profile-section-card">
                <div className="profile-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ borderBottom: 'none', paddingBottom: 0, margin: 0 }}>Project Work Done</h2>
                  <button className="btn-outline" onClick={handleAddProject}>
                    <Plus size={16} /> Add Project
                  </button>
                </div>
                
                {projects.length === 0 ? (
                  <p style={{ fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>
                    No project works added yet. Click "+ Add Project" above to document your work.
                  </p>
                ) : (
                  <div className="dynamic-list-container">
                    {projects.map((proj) => (
                      <div key={proj.id} className="dynamic-item-card">
                        <div className="form-grid-2">
                          <div className="form-group">
                            <label className="form-label">Project Title</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={proj.title}
                              placeholder="e.g. Hirely AI Plattform"
                              onChange={(e) => handleUpdateProject(proj.id, 'title', e.target.value)}
                            />
                          </div>

                          <div className="form-group">
                            <label className="form-label">Technologies Used</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={proj.technologies}
                              placeholder="e.g. React, Node.js, Tailwind"
                              onChange={(e) => handleUpdateProject(proj.id, 'technologies', e.target.value)}
                            />
                          </div>

                          <div className="form-group">
                            <label className="form-label">Start Date</label>
                            <div className="date-input-wrapper">
                              <input 
                                type="text" 
                                className="form-input" 
                                value={proj.startDate}
                                placeholder="e.g. January, 2025"
                                onChange={(e) => handleUpdateProject(proj.id, 'startDate', e.target.value)}
                              />
                              <Calendar className="date-input-icon" />
                            </div>
                          </div>

                          <div className="form-group">
                            <label className="form-label">End Date</label>
                            <div className="date-input-wrapper">
                              <input 
                                type="text" 
                                className="form-input" 
                                value={proj.endDate}
                                placeholder="e.g. Present"
                                onChange={(e) => handleUpdateProject(proj.id, 'endDate', e.target.value)}
                              />
                              <Calendar className="date-input-icon" />
                            </div>
                          </div>

                          <div className="form-group form-grid-full">
                            <label className="form-label">Project Description</label>
                            <textarea 
                              className="form-input profile-textarea"
                              value={proj.description}
                              placeholder="Outline project scopes and your direct inputs..."
                              onChange={(e) => handleUpdateProject(proj.id, 'description', e.target.value)}
                            ></textarea>
                          </div>
                        </div>

                        <div className="dynamic-item-actions">
                          <button className="btn-danger-outline" onClick={() => handleDeleteProject(proj.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Achievements Section */}
              <div className="profile-section-card">
                <div className="profile-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ borderBottom: 'none', paddingBottom: 0, margin: 0 }}>Achievements</h2>
                  <button className="btn-outline" onClick={handleAddAchievement}>
                    <Plus size={16} /> Add Achievement
                  </button>
                </div>
                
                {achievements.length === 0 ? (
                  <p style={{ fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>
                    No achievements added yet. Click "+ Add Achievement" above to add some.
                  </p>
                ) : (
                  <div className="dynamic-list-container">
                    {achievements.map((ach) => (
                      <div key={ach.id} className="dynamic-item-card">
                        <div className="form-grid-2">
                          <div className="form-group">
                            <label className="form-label">Achievement Title</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={ach.title}
                              placeholder="e.g. Hackathon Winner"
                              onChange={(e) => handleUpdateAchievement(ach.id, 'title', e.target.value)}
                            />
                          </div>

                          <div className="form-group">
                            <label className="form-label">Issuing Organization</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={ach.issuer}
                              placeholder="e.g. OpenTech Foundation"
                              onChange={(e) => handleUpdateAchievement(ach.id, 'issuer', e.target.value)}
                            />
                          </div>

                          <div className="form-group">
                            <label className="form-label">Date Awarded</label>
                            <div className="date-input-wrapper">
                              <input 
                                type="text" 
                                className="form-input" 
                                value={ach.date}
                                placeholder="e.g. March, 2025"
                                onChange={(e) => handleUpdateAchievement(ach.id, 'date', e.target.value)}
                              />
                              <Calendar className="date-input-icon" />
                            </div>
                          </div>

                          <div className="form-group form-grid-full">
                            <label className="form-label">Brief Description</label>
                            <textarea 
                              className="form-input profile-textarea"
                              value={ach.description}
                              placeholder="Highlight key metrics or award contexts..."
                              onChange={(e) => handleUpdateAchievement(ach.id, 'description', e.target.value)}
                            ></textarea>
                          </div>
                        </div>

                        <div className="dynamic-item-actions">
                          <button className="btn-danger-outline" onClick={() => handleDeleteAchievement(ach.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Work Experience Section */}
              <div className="profile-section-card">
                <div className="profile-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ borderBottom: 'none', paddingBottom: 0, margin: 0 }}>Work Experience</h2>
                  <button className="btn-outline" onClick={handleAddExperience}>
                    <Plus size={16} /> Add Experience
                  </button>
                </div>
                
                {workExperience.length === 0 ? (
                  <p style={{ fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>
                    No work experience added yet. Click "+ Add Experience" above to add some.
                  </p>
                ) : (
                  <div className="dynamic-list-container">
                    {workExperience.map((exp) => (
                      <div key={exp.id} className="dynamic-item-card">
                        <div className="form-grid-2">
                          <div className="form-group">
                            <label className="form-label">Institution / Company</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={exp.company}
                              placeholder="e.g. Google"
                              onChange={(e) => handleUpdateExperience(exp.id, 'company', e.target.value)}
                            />
                          </div>

                          <div className="form-group">
                            <label className="form-label">Role / Degree</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={exp.role}
                              placeholder="e.g. Software Engineer"
                              onChange={(e) => handleUpdateExperience(exp.id, 'role', e.target.value)}
                            />
                          </div>

                          <div className="form-group">
                            <label className="form-label">Start Date</label>
                            <div className="date-input-wrapper">
                              <input 
                                type="text" 
                                className="form-input" 
                                value={exp.startDate}
                                placeholder="e.g. January, 2023"
                                onChange={(e) => handleUpdateExperience(exp.id, 'startDate', e.target.value)}
                              />
                              <Calendar className="date-input-icon" />
                            </div>
                          </div>

                          <div className="form-group">
                            <label className="form-label">End Date</label>
                            <div className="date-input-wrapper">
                              <input 
                                type="text" 
                                className="form-input" 
                                value={exp.endDate}
                                placeholder="e.g. Present"
                                onChange={(e) => handleUpdateExperience(exp.id, 'endDate', e.target.value)}
                              />
                              <Calendar className="date-input-icon" />
                            </div>
                          </div>

                          <div className="form-group form-grid-full">
                            <label className="form-label">Description / Responsibilities</label>
                            <textarea 
                              className="form-input profile-textarea"
                              value={exp.description}
                              placeholder="Describe your achievements..."
                              onChange={(e) => handleUpdateExperience(exp.id, 'description', e.target.value)}
                            ></textarea>
                          </div>
                        </div>

                        <div className="dynamic-item-actions">
                          <button className="btn-danger-outline" onClick={() => handleDeleteExperience(exp.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Education Section */}
              <div className="profile-section-card">
                <div className="profile-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ borderBottom: 'none', paddingBottom: 0, margin: 0 }}>Education</h2>
                  <button className="btn-outline" onClick={handleAddEducation}>
                    <Plus size={16} /> Add Education
                  </button>
                </div>
                
                {education.length === 0 ? (
                  <p style={{ fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>
                    No academic records added yet. Click "+ Add Education" above to add some.
                  </p>
                ) : (
                  <div className="dynamic-list-container">
                    {education.map((edu) => (
                      <div key={edu.id} className="dynamic-item-card">
                        <div className="form-grid-2">
                          <div className="form-group">
                            <label className="form-label">Institution</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={edu.institution}
                              placeholder="e.g. CMRIT"
                              onChange={(e) => handleUpdateEducation(edu.id, 'institution', e.target.value)}
                            />
                          </div>

                          <div className="form-group">
                            <label className="form-label">Degree</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={edu.degree}
                              placeholder="e.g. Master's"
                              onChange={(e) => handleUpdateEducation(edu.id, 'degree', e.target.value)}
                            />
                          </div>

                          <div className="form-group">
                            <label className="form-label">Start Date</label>
                            <div className="date-input-wrapper">
                              <input 
                                type="text" 
                                className="form-input" 
                                value={edu.startDate}
                                placeholder="December, 2024"
                                onChange={(e) => handleUpdateEducation(edu.id, 'startDate', e.target.value)}
                              />
                              <Calendar className="date-input-icon" />
                            </div>
                          </div>

                          <div className="form-group">
                            <label className="form-label">End Date</label>
                            <div className="date-input-wrapper">
                              <input 
                                type="text" 
                                className="form-input" 
                                value={edu.endDate}
                                placeholder="April, 2026"
                                onChange={(e) => handleUpdateEducation(edu.id, 'endDate', e.target.value)}
                              />
                              <Calendar className="date-input-icon" />
                            </div>
                          </div>

                          <div className="form-group form-grid-full">
                            <label className="form-label">Courses Completed / Done</label>
                            <textarea 
                              className="form-input profile-textarea"
                              value={edu.coursesDone || ''}
                              placeholder="e.g. Advanced Web Development, Data Structures, Machine Learning"
                              style={{ minHeight: '80px' }}
                              onChange={(e) => handleUpdateEducation(edu.id, 'coursesDone', e.target.value)}
                            ></textarea>
                          </div>
                        </div>

                        <div className="dynamic-item-actions">
                          <button className="btn-danger-outline" onClick={() => handleDeleteEducation(edu.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Save Profile Button */}
              <div className="profile-save-container" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
                <button className="btn-primary" onClick={onSave} style={{ padding: '14px 28px', fontSize: '1rem', fontWeight: '600' }}>
                  Save All Details
                </button>
              </div>

            </div>
          )}

          {/* ========================================================================= */}
          {/* 3. RESUME BUILDER SCREEN                                                  */}
          {/* ========================================================================= */}
          {view === 'resume' && (
            <div className="resume-preview-container">
              
              {/* Left Settings & ATS score Ring Gauge */}
              <div className="resume-settings-column" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {renderATSGauge(atsScore)}

                <div className="card">
                  <h3>Resume Settings</h3>
                  <p>Your resume is compiled instantly using AI structure. You can customize details on your Profile tab and download or print the sheet.</p>
                  <button className="btn-primary" onClick={handlePrintResume}>
                    <Download size={18} /> Print / Download PDF
                  </button>
                </div>
              </div>

              {/* A4 Compiled Resume Paper */}
              <div className="resume-paper-wrapper">
                <div className="resume-paper" id="resume-printable-area">
                  
                  {/* Photo Head Header */}
                  <div className="resume-header" style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
                    <div className="resume-header-photo">
                      <img 
                        src={profile.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100&h=100"} 
                        alt="candidate CV picture" 
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = `https://ui-avatars.com/api/?name=${profile.firstName}+${profile.lastName}&background=6d7f95&color=fff`;
                        }}
                      />
                    </div>
                    <div style={{ flexGrow: 1 }}>
                      <h1 style={{ textTransform: 'capitalize' }}>{profile.firstName || 'First'} {profile.lastName || 'Last'}</h1>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px 24px', marginTop: '10px', fontSize: '0.82rem', color: '#4b5563' }}>
                        {profile.email && <div><strong>Email:</strong> {profile.email}</div>}
                        {profile.linkedin && (
                          <div>
                            <strong>LinkedIn:</strong> <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', color: 'inherit' }}>{profile.linkedin.replace(/^https?:\/\/(www\.)?/, '')}</a>
                          </div>
                        )}
                        {profile.phone && <div><strong>Phone:</strong> {profile.phone}</div>}
                        {profile.github && (
                          <div>
                            <strong>GitHub:</strong> <a href={profile.github} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', color: 'inherit' }}>{profile.github.replace(/^https?:\/\/(www\.)?/, '')}</a>
                          </div>
                        )}
                        {profile.dob && <div><strong>DOB:</strong> {profile.dob}</div>}
                        {profile.gender && <div><strong>Gender:</strong> {profile.gender}</div>}
                      </div>
                    </div>
                  </div>

                  {profile.summary && (
                    <div>
                      <div className="resume-section-title">Professional Summary</div>
                      <p style={{ fontSize: '0.8rem', color: '#374151' }}>{profile.summary}</p>
                    </div>
                  )}

                  {/* Work Experience Section */}
                  {workExperience.length > 0 && (
                    <div>
                      <div className="resume-section-title">Work Experience</div>
                      {workExperience.map((exp) => (
                        <div key={exp.id} className="resume-item">
                          <div className="resume-item-header">
                            <span>{exp.role || 'Position'}</span>
                            <span>{exp.startDate || 'Start'} - {exp.endDate || 'End'}</span>
                          </div>
                          <div className="resume-item-sub">
                            <span>{exp.company || 'Company'}</span>
                          </div>
                          {exp.description && <p style={{ fontSize: '0.8rem', color: '#4b5563', marginTop: '2px' }}>{exp.description}</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Education Section */}
                  {education.length > 0 && (
                    <div>
                      <div className="resume-section-title">Education</div>
                      {education.map((edu) => (
                        <div key={edu.id} className="resume-item">
                          <div className="resume-item-header">
                            <span>{edu.degree || 'Degree'}</span>
                            <span>{edu.startDate || 'Start'} - {edu.endDate || 'End'}</span>
                          </div>
                          <div className="resume-item-sub">
                            <span>{edu.institution || 'Institution'}</span>
                          </div>
                          {edu.coursesDone && (
                            <p style={{ fontSize: '0.8rem', color: '#4b5563', marginTop: '2px' }}>
                              <strong>Courses Done:</strong> {edu.coursesDone}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Dynamic Projects Section */}
                  {projects.length > 0 && (
                    <div>
                      <div className="resume-section-title">Project Work Done</div>
                      {projects.map((proj) => (
                        <div key={proj.id} className="resume-item">
                          <div className="resume-item-header">
                            <span>{proj.title || 'Project Title'}</span>
                            <span>{proj.startDate || 'Start'} - {proj.endDate || 'End'}</span>
                          </div>
                          <div className="resume-item-sub">
                            <span>Technologies: {proj.technologies || 'None declared'}</span>
                          </div>
                          {proj.description && <p style={{ fontSize: '0.8rem', color: '#4b5563', marginTop: '2px' }}>{proj.description}</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Dynamic Achievements Section */}
                  {achievements.length > 0 && (
                    <div>
                      <div className="resume-section-title">Achievements</div>
                      {achievements.map((ach) => (
                        <div key={ach.id} className="resume-item">
                          <div className="resume-item-header">
                            <span>{ach.title || 'Achievement Title'}</span>
                            <span>{ach.date || 'Date'}</span>
                          </div>
                          <div className="resume-item-sub">
                            <span>Issued by: {ach.issuer || 'Unknown Organization'}</span>
                          </div>
                          {ach.description && <p style={{ fontSize: '0.8rem', color: '#4b5563', marginTop: '2px' }}>{ach.description}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 4. JOB SEARCH SCREEN                                                      */}
          {/* ========================================================================= */}
          {view === 'jobs' && (
            <div className="job-search-container">
              <div className="job-search-header">
                <h2>Job Search Suggestions</h2>
              </div>

              <div className="profile-section-card" style={{ padding: '24px', marginBottom: '24px' }}>
                <div className="search-bar-wrapper">
                  <div className="date-input-wrapper" style={{ flexGrow: 1 }}>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="Search roles, companies, or keywords (e.g. React)..."
                      value={jobSearchQuery}
                      onChange={(e) => setJobSearchQuery(e.target.value)}
                    />
                    <Search className="date-input-icon" />
                  </div>
                </div>
              </div>

              <div className="job-suggestions-list">
                {filteredJobs.length === 0 ? (
                  <p style={{ fontStyle: 'italic', textAlign: 'center', padding: '40px 0' }}>
                    No jobs matching "{jobSearchQuery}" were found. Try another search.
                  </p>
                ) : (
                  filteredJobs.map((job) => {
                    const isApplied = appliedJobIds.includes(job.id);
                    return (
                      <div key={job.id} className="job-card">
                        <div className="job-info">
                          <h3 style={{ fontSize: '1.15rem' }}>{job.role}</h3>
                          <p style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{job.company} • <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>{job.location}</span></p>
                          <div className="job-tags" style={{ marginTop: '8px' }}>
                            {job.tags.map(tag => (
                              <span key={tag} className="job-tag">{tag}</span>
                            ))}
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
                          <span className="job-salary">{job.salary}</span>
                          <button 
                            className={`btn-primary ${isApplied ? 'btn-secondary' : ''}`}
                            onClick={() => handleApplyJob(job.id, job.role)}
                            disabled={isApplied}
                            style={{ 
                              padding: '8px 16px', 
                              fontSize: '0.85rem',
                              backgroundColor: isApplied ? '#22c55e' : undefined,
                              color: isApplied ? 'white' : undefined,
                              cursor: isApplied ? 'default' : 'pointer'
                            }}
                          >
                            {isApplied ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <Check size={14} /> Applied
                              </span>
                            ) : 'Apply Now'}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 6. ATS SCANNER SCREEN                                                     */}
          {/* ========================================================================= */}
          {view === 'ats-scan' && (
            <div className="ats-scan-container">
              <div className="ats-scan-header" style={{ marginBottom: '32px' }}>
                <h2>External Resume ATS Scanner</h2>
                <p>Upload your PDF resume from outside to check its structural compliance and get a detailed ATS score in percentage.</p>
              </div>

              {!scanLoading && !scanResult && (
                <div className="card ats-upload-card" style={{ padding: '48px 32px', textAlign: 'center' }}>
                  <div className="ats-upload-zone" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                    <div className="upload-icon-pulse-wrapper" style={{ padding: '20px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)' }}>
                      <Upload className="upload-icon-pulse" size={40} />
                    </div>
                    <h3>Analyze Outside Resume</h3>
                    <p style={{ maxWidth: '400px', margin: '0 auto', fontSize: '0.9rem' }}>
                      Drag and drop your PDF file here, or select it manually to run an in-depth parsing scan.
                    </p>
                    <label className="btn-primary" style={{ cursor: 'pointer', marginTop: '8px', display: 'inline-flex', padding: '12px 24px' }}>
                      <Upload size={16} /> Choose PDF File
                      <input 
                        type="file" 
                        accept="application/pdf" 
                        style={{ display: 'none' }} 
                        onChange={handleExternalResumeUpload} 
                      />
                    </label>
                    <span className="file-type-hint" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Accepted format: PDF only. Max size 5MB.
                    </span>
                    {scanError && (
                      <div className="scan-error-msg" style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <AlertCircle size={16} /> {scanError}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {scanLoading && (
                <div className="card ats-loading-card" style={{ padding: '60px 32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
                  <div className="ats-loading-spinner-wrapper">
                    <div className="ats-loading-spinner"></div>
                  </div>
                  <h3>Analyzing Resume Structure...</h3>
                  <p style={{ maxWidth: '450px', fontSize: '0.9rem' }}>
                    Extracted PDF content successfully. Running parser checks on contacts, professional summaries, achievements, projects, work history, and skills list...
                  </p>
                </div>
              )}

              {!scanLoading && scanResult && (
                <div className="ats-result-layout" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div className="ats-result-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                    
                    {/* Left Score Card */}
                    <div className="card ats-score-card" style={{ padding: '32px' }}>
                      <h3 style={{ marginBottom: '16px', fontSize: '1.2rem', fontWeight: 600 }}>External ATS Compatibility</h3>
                      {renderATSGauge(scanResult.score)}
                      
                      <div className="ats-file-details" style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-color)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div><strong>File:</strong> <span style={{ color: 'var(--text-secondary)' }}>{scanResult.fileName}</span></div>
                        <div><strong>Size:</strong> <span style={{ color: 'var(--text-secondary)' }}>{scanResult.fileSize}</span></div>
                      </div>
                      
                      <button className="btn-outline" onClick={handleClearScan} style={{ width: '100%', justifyContent: 'center', marginTop: '20px', padding: '12px' }}>
                        Upload New Resume
                      </button>
                    </div>

                    {/* Right Checklist Card */}
                    <div className="card ats-checklist-card" style={{ padding: '32px' }}>
                      <h3 style={{ marginBottom: '8px', fontSize: '1.2rem', fontWeight: 600 }}>Parser Checklist Findings</h3>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                        Each found section increases ATS compliance probability for candidate matches:
                      </p>
                      
                      <div className="ats-checklist-items" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {Object.entries(scanResult.checks).map(([key, passed]) => {
                          const labelMap = {
                            email: 'Email Contact Info',
                            phone: 'Phone Contact Info',
                            linkedin: 'LinkedIn Profile Link',
                            github: 'GitHub URL Link',
                            summary: 'Summary / Profile Header',
                            experience: 'Employment Work History',
                            education: 'Academic Education Block',
                            skills: 'Core Skills & Competencies',
                            projects: 'Projects or Achievements'
                          };
                          return (
                            <div key={key} className={`ats-checklist-item ${passed ? 'passed' : 'failed'}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', backgroundColor: passed ? 'rgba(34, 197, 94, 0.03)' : 'rgba(239, 68, 68, 0.03)' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {passed ? (
                                  <Check className="icon-check" size={16} style={{ color: '#22c55e' }} />
                                ) : (
                                  <AlertCircle className="icon-error" size={16} style={{ color: '#ef4444' }} />
                                )}
                                <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>{labelMap[key] || key}</span>
                              </div>
                              <span className={`status-badge ${passed ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.75rem', fontWeight: 600, padding: '4px 8px', borderRadius: '4px', backgroundColor: passed ? '#22c55e' : '#ef4444', color: 'white' }}>
                                {passed ? 'Found' : 'Missing'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>

                  {/* Feedback Advice Card */}
                  <div className="card ats-feedback-card" style={{ padding: '32px' }}>
                    <h3 style={{ marginBottom: '12px' }}>ATS Optimization Feedback</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem' }}>
                      {scanResult.score === 100 ? (
                        <p style={{ color: '#22c55e', fontWeight: 500 }}>
                          Outstanding! Your resume contains all the essential headers and contact sections required for advanced parsing systems. It is fully optimized for ATS scanners.
                        </p>
                      ) : (
                        <>
                          <p>Based on our extraction analysis, here are recommendations to improve your ATS score:</p>
                          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            {Object.entries(scanResult.checks).map(([key, passed]) => {
                              if (passed) return null;
                              const adviceMap = {
                                email: "Include a valid email address so recruiters can contact you.",
                                phone: "Add your phone number to ensure phone screen availability.",
                                linkedin: "Insert your LinkedIn profile link to provide verification of your background.",
                                github: "Add a GitHub link to showcase repositories and portfolio projects.",
                                summary: "Include a 'Summary' or 'Professional Profile' section at the top.",
                                experience: "Detail your previous employment using clear 'Experience' or 'Work History' headers.",
                                education: "List your degree program and school using standard 'Education' headers.",
                                skills: "Include a dedicated section listing your key 'Skills' and tools.",
                                projects: "Add a 'Projects' or 'Achievements' section to highlight your practical work."
                              };
                              return (
                                <li key={key} style={{ color: 'var(--text-secondary)' }}>
                                  <strong>{key.charAt(0).toUpperCase() + key.slice(1)}:</strong> {adviceMap[key]}
                                </li>
                              );
                            })}
                          </ul>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Bottom Text Extracted Preview Card */}
                  <div className="card ats-preview-card" style={{ padding: '32px' }}>
                    <h3 style={{ marginBottom: '8px' }}>Extracted Text Preview</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                      This is the plain text readable stream extracted from your PDF document by our parser.
                    </p>
                    <div style={{ padding: '16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', maxHeight: '240px', overflowY: 'auto' }}>
                      <pre style={{ margin: 0, fontFamily: 'monospace', fontSize: '0.78rem', whiteSpace: 'pre-wrap', color: 'var(--text-secondary)' }}>
                        {scanResult.previewText}
                      </pre>
                    </div>
                  </div>

                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* 5. SETTINGS SCREEN                                                        */}
          {/* ========================================================================= */}
          {view === 'settings' && (
            <div className="profile-section-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
              <div className="profile-section-header">
                <h2>Settings</h2>
                <p>Manage application states, visual interfaces, and platform data.</p>
              </div>

              <div className="settings-list">
                <div className="settings-item">
                  <div className="settings-info">
                    <span style={{ fontWeight: 600 }}>Dark Theme Interface</span>
                    <p style={{ fontSize: '0.85rem' }}>Switch between dark and light themes.</p>
                  </div>
                  <label className="switch">
                    <input 
                      type="checkbox" 
                      checked={darkMode}
                      onChange={(e) => setDarkMode(e.target.checked)}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="settings-item">
                  <div className="settings-info">
                    <span style={{ fontWeight: 600 }}>Restore Default Data</span>
                    <p style={{ fontSize: '0.85rem' }}>Resets profile records to the initial sandbox entries.</p>
                  </div>
                  <button className="btn-outline" onClick={handleResetData}>
                    Reset Profile
                  </button>
                </div>

                <div className="settings-item" style={{ borderBottom: 'none' }}>
                  <div className="settings-info">
                    <span style={{ fontWeight: 600, color: '#ef4444' }}>Danger Zone</span>
                    <p style={{ fontSize: '0.85rem' }}>Instantly log out of the Hirely account session.</p>
                  </div>
                  <button className="btn-primary" style={{ backgroundColor: '#ef4444' }} onClick={handleSignOut}>
                    Sign Out Account
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
