import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import DashboardLayout from './components/DashboardLayout';

function App() {
  // Navigation State
  const [view, setView] = useState('landing');
  
  // User Session State
  const [user, setUser] = useState(null);

  // Profile Details State (prepopulated from screenshots + new requirements)
  // Profile Details State (prepopulated from screenshots + new requirements)
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('hirely_profile');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return {
      firstName: 'gagan',
      lastName: 'sandesh',
      email: 'mr.gagansandesh@gmail.com',
      phone: '07892607984',
      summary: 'A passionate developer with experience in building web applications.',
      dob: '1999-08-15',
      gender: 'Male',
      photo: null, // stores base64 image data string
      linkedin: 'https://linkedin.com/in/gagansandesh',
      github: 'https://github.com/gagansandesh'
    };
  });

  // Work Experience State (empty by default as seen in screenshot)
  const [workExperience, setWorkExperience] = useState(() => {
    const saved = localStorage.getItem('hirely_workExperience');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [];
  });

  // Education State (prepopulated with CMRIT entry as seen in screenshot)
  const [education, setEducation] = useState(() => {
    const saved = localStorage.getItem('hirely_education');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      {
        id: 'default-edu',
        institution: 'CMRIT',
        degree: "Master's",
        startDate: 'December, 2024',
        endDate: 'April, 2026',
        coursesDone: 'Advanced Web Development, Database Management Systems, Software Engineering'
      }
    ];
  });

  // Project Work Done State (prepopulated for premium initial score)
  const [projects, setProjects] = useState(() => {
    const saved = localStorage.getItem('hirely_projects');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      {
        id: 'default-proj-1',
        title: 'Hirely AI Recruiter Platform',
        technologies: 'React, Node.js, OpenAI API',
        startDate: 'January, 2025',
        endDate: 'Present',
        description: 'Designed and developed a premium job search and automated resume builder system. Implemented state management, custom responsive layout grids, and dynamic completion formulas.'
      }
    ];
  });

  // Achievements State (prepopulated for premium initial score)
  const [achievements, setAchievements] = useState(() => {
    const saved = localStorage.getItem('hirely_achievements');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      {
        id: 'default-ach-1',
        title: 'First Place - National AI Hackathon 2025',
        issuer: 'OpenTech Foundation',
        date: 'March, 2025',
        description: 'Awarded top honors for designing an autonomous developer agent with smart planning interfaces.'
      }
    ];
  });

  // Toast Notification State
  const [toast, setToast] = useState(null);
  
  // Dark Mode Theme State
  const [darkMode, setDarkMode] = useState(false);

  // Helper to trigger custom visual toast notifications
  const showToast = (title, message) => {
    setToast({ title, message });
  };

  const handleSave = () => {
    localStorage.setItem('hirely_profile', JSON.stringify(profile));
    localStorage.setItem('hirely_workExperience', JSON.stringify(workExperience));
    localStorage.setItem('hirely_education', JSON.stringify(education));
    localStorage.setItem('hirely_projects', JSON.stringify(projects));
    localStorage.setItem('hirely_achievements', JSON.stringify(achievements));
    showToast('Changes Saved', 'All profile details and resume sections have been saved successfully.');
  };

  // Auto-clear toast notifications
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Manage body class for theme switching
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }, [darkMode]);

  return (
    <>
      {/* Dynamic View Router */}
      {view === 'landing' && (
        <LandingPage 
          setView={setView} 
          user={user} 
        />
      )}

      {view === 'login' && (
        <LoginPage 
          setView={setView} 
          setUser={setUser} 
          showToast={showToast} 
        />
      )}

      {/* Main Dashboard Views (overview, profile, resume, jobs, settings, ats-scan) */}
      {['overview', 'profile', 'resume', 'jobs', 'settings', 'ats-scan'].includes(view) && (
        <DashboardLayout
          view={view}
          setView={setView}
          user={user}
          setUser={setUser}
          profile={profile}
          setProfile={setProfile}
          workExperience={workExperience}
          setWorkExperience={setWorkExperience}
          education={education}
          setEducation={setEducation}
          projects={projects}
          setProjects={setProjects}
          achievements={achievements}
          setAchievements={setAchievements}
          showToast={showToast}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          onSave={handleSave}
        />
      )}

      {/* Toast Notification Container */}
      {toast && (
        <div className="toast-container">
          <div className="toast">
            <span className="toast-title">{toast.title}</span>
            <span className="toast-desc">{toast.message}</span>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
