import React, { useState, useEffect, useRef } from 'react';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import ServicesPage from './components/ServicesPage';
import AboutPage from './components/AboutPage';
import ContactPage from './components/ContactPage';
import ImageDetectionPage from './components/ImageDetectionPage';
import VideoDetectionPage from './components/VideoDetectionPage';
import LiveDetectionPage from './components/LiveDetectionPage';
import UserHistoryPage from './components/UserHistoryPage';
import HomePage from './components/HomePage';
import Modal from './components/Modal';
import { UserCircleIcon, ChartBarIcon, HistoryIcon, FullscreenIcon, MinimizeIcon, CameraIcon, SunIcon, MoonIcon, ChatBubbleIcon } from './components/IconComponents';
import type { AnalysisHistoryItem, AnalysisResult, LoginRecord } from './types';

export type Page = 'home' | 'login' | 'signup' | 'services' | 'about' | 'contact' | 'imageDetection' | 'videoDetection' | 'liveDetection' | 'userHistory';

interface CurrentUser {
  name: string;
  email: string;
  role: 'user' | 'admin';
}

// Helper to safely get initial state from localStorage
function getInitialState<T>(key: string, defaultValue: T): T {
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn(`Error reading localStorage key "${key}":`, error);
    return defaultValue;
  }
}


function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(() => getInitialState('app_currentUser', null));
  const [redirectPage, setRedirectPage] = useState<Page | null>(null);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [globalAnalysisHistory, setGlobalAnalysisHistory] = useState<AnalysisHistoryItem[]>(() => getInitialState('app_globalAnalysisHistory', []));
  const [loginHistory, setLoginHistory] = useState<LoginRecord[]>(() => getInitialState('app_loginHistory', []));
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [users, setUsers] = useState<any[]>(() => getInitialState('app_users', []));
  const [isLoginErrorModalOpen, setIsLoginErrorModalOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem('app_theme');
    return savedTheme === 'dark' ? 'dark' : 'light';
  });
  const [profilePictures, setProfilePictures] = useState<Record<string, string>>(() => getInitialState('app_profilePictures', {}));
  
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const profilePicInputRef = useRef<HTMLInputElement>(null);

  const isLoggedIn = !!currentUser;

  // Persist state to localStorage whenever it changes
  useEffect(() => { localStorage.setItem('app_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('app_globalAnalysisHistory', JSON.stringify(globalAnalysisHistory)); }, [globalAnalysisHistory]);
  useEffect(() => { localStorage.setItem('app_loginHistory', JSON.stringify(loginHistory)); }, [loginHistory]);
  useEffect(() => { localStorage.setItem('app_currentUser', JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem('app_profilePictures', JSON.stringify(profilePictures)); }, [profilePictures]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
            setIsProfileMenuOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('app_theme', theme);
  }, [theme]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const enterFullscreen = () => {
    if (document.fullscreenElement) return;
    document.documentElement.requestFullscreen().catch(err => {
      console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
    });
  };

  const exitFullscreen = () => {
    if (!document.fullscreenElement) return;
    document.exitFullscreen();
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      enterFullscreen();
    } else {
      exitFullscreen();
    }
  };

  const navigateTo = (page: Page) => {
    window.scrollTo(0, 0);
    
    const protectedPages: Page[] = ['imageDetection', 'videoDetection', 'liveDetection', 'userHistory'];

    if (protectedPages.includes(page) && !isLoggedIn) {
      setRedirectPage(page);
      setCurrentPage('login');
    } else {
      setCurrentPage(page);
    }
    
    setIsProfileMenuOpen(false);
  }
  
  const doLogin = (user: CurrentUser) => {
    setCurrentUser(user);
    if (redirectPage) {
      navigateTo(redirectPage);
      setRedirectPage(null);
    } else {
      navigateTo('home');
    }
  }

  const handleLogout = () => {
    setCurrentUser(null);
    setRedirectPage(null);
    navigateTo('home');
  };

  const handleAnalysisComplete = (result: AnalysisResult, previewUrl: string, type: 'image' | 'video') => {
    if (!currentUser) return;
    const newHistoryItem: AnalysisHistoryItem = {
      id: new Date().toISOString(),
      userEmail: currentUser.email,
      type,
      result,
      previewUrl,
      date: new Date().toLocaleString()
    };
    setGlobalAnalysisHistory(prevHistory => [newHistoryItem, ...prevHistory]);
  };

  const handleLogin = (credentials: {email: string, password: string}) => {
    if (credentials.email === 'admin@gmail.com' && credentials.password === 'admin789') {
      doLogin({ name: 'Admin User', email: 'admin@gmail.com', role: 'admin' });
      return;
    }
    
    const user = users.find(u => u.email === credentials.email && u.password === credentials.password);
    if (user) {
      setLoginHistory(prev => [...prev, { userEmail: user.email, loginDate: new Date().toLocaleString() }]);
      doLogin({ name: user.name, email: user.email, role: 'user' });
    } else {
      setIsLoginErrorModalOpen(true);
    }
  };

  const handleSignup = (newUser: any) => {
    if (users.some(u => u.email === newUser.email)) {
      alert("An account with this email already exists.");
      return;
    }
    setUsers(prev => [...prev, newUser]);
    setLoginHistory(prev => [...prev, { userEmail: newUser.email, loginDate: new Date().toLocaleString() }]);
    doLogin({ name: newUser.name, email: newUser.email, role: 'user' });
  };

  const handleModalSignup = () => {
    setIsLoginErrorModalOpen(false);
    navigateTo('signup');
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
    setIsProfileMenuOpen(false);
  };

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && currentUser) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onloadend = () => {
            setProfilePictures(prev => ({ ...prev, [currentUser.email]: reader.result as string }));
        };
        reader.readAsDataURL(file);
    }
    setIsProfileMenuOpen(false);
  };
  
  const triggerProfilePicChange = () => {
      profilePicInputRef.current?.click();
  };

  const userProfilePic = currentUser ? profilePictures[currentUser.email] : null;
  
  const renderPage = () => {
    switch (currentPage) {
      case 'home': return <HomePage onNavigate={navigateTo} isLoggedIn={isLoggedIn} isFullscreen={isFullscreen} />;
      case 'login': return <LoginPage onNavigateToSignup={() => navigateTo('signup')} onLogin={handleLogin} fromRedirect={!!redirectPage} />;
      case 'signup': return <SignupPage onNavigateToLogin={() => navigateTo('login')} onSignup={handleSignup} fromRedirect={!!redirectPage} />;
      case 'services': return <ServicesPage onNavigate={navigateTo} isFullscreen={isFullscreen} />;
      case 'about': return <AboutPage onNavigate={navigateTo} isFullscreen={isFullscreen} />;
      case 'contact': return <ContactPage isFullscreen={isFullscreen} />;
      case 'imageDetection': return <ImageDetectionPage onAnalysisComplete={handleAnalysisComplete} enterFullscreen={enterFullscreen} exitFullscreen={exitFullscreen} isFullscreen={isFullscreen} />;
      case 'videoDetection': return <VideoDetectionPage onAnalysisComplete={handleAnalysisComplete} enterFullscreen={enterFullscreen} exitFullscreen={exitFullscreen} isFullscreen={isFullscreen} />;
      case 'liveDetection': return <LiveDetectionPage onAnalysisComplete={handleAnalysisComplete} enterFullscreen={enterFullscreen} exitFullscreen={exitFullscreen} isFullscreen={isFullscreen} />;
      case 'userHistory':
        if (currentUser?.role === 'admin') {
          return <UserHistoryPage history={globalAnalysisHistory} loginHistory={loginHistory} isAdmin={true} isFullscreen={isFullscreen} />;
        }
        const userHistory = globalAnalysisHistory.filter(item => item.userEmail === currentUser?.email);
        return <UserHistoryPage history={userHistory} isAdmin={false} isFullscreen={isFullscreen} />;
      default: return <HomePage onNavigate={navigateTo} isLoggedIn={isLoggedIn} isFullscreen={isFullscreen}/>;
    }
  };

  const navContainerClasses = `flex items-center justify-between ${isFullscreen ? 'w-full' : 'max-w-7xl mx-auto'}`;
  const footerContainerClasses = `text-center text-sm text-gray-400 ${isFullscreen ? 'w-full' : 'max-w-7xl mx-auto'}`;

  return (
    <div className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 font-sans antialiased min-h-screen flex flex-col">
      <header className="py-4 px-4 sm:px-6 lg:px-8 bg-blue-900 dark:bg-gray-900/80 text-white shadow-md sticky top-0 z-40">
        <nav className={navContainerClasses}>
          <div className="text-xl font-bold cursor-pointer" onClick={() => navigateTo('home')}>AI Deepfake Detector</div>
          <div className="hidden md:flex items-center space-x-6 lg:space-x-8">
            <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('home'); }} className="relative group text-gray-300 hover:text-white transition-colors py-2">
              Home
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-400 rounded-full transition-all duration-300 group-hover:w-full"></span>
            </a>
            <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('services'); }} className="relative group text-gray-300 hover:text-white transition-colors py-2">
              Services
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-400 rounded-full transition-all duration-300 group-hover:w-full"></span>
            </a>
            <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('about'); }} className="relative group text-gray-300 hover:text-white transition-colors py-2">
              Help
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-400 rounded-full transition-all duration-300 group-hover:w-full"></span>
            </a>
            <div className="h-6 w-px bg-blue-700 dark:bg-gray-700"></div>
            <div className="flex items-center space-x-4">
              {isLoggedIn ? (
                <>
                  <div className="relative" ref={profileMenuRef}>
                      <button onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)} className="text-gray-300 hover:text-white transition-colors p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-blue-900 dark:focus:ring-offset-gray-900 focus:ring-white" aria-label="View profile">
                         {userProfilePic ? (
                            <img src={userProfilePic} alt="Profile" className="w-8 h-8 rounded-full object-cover" />
                          ) : (
                            <UserCircleIcon className="w-8 h-8" />
                          )}
                      </button>
                      {isProfileMenuOpen && (
                        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 origin-top-right animate-in fade-in-25 slide-in-from-top-2 duration-200">
                          <div className="px-4 py-3">
                              <p className="text-sm font-semibold text-gray-900 dark:text-white" role="none">{currentUser?.name}</p>
                              <p className="text-sm text-gray-500 dark:text-gray-400 truncate" role="none">{currentUser?.email}</p>
                          </div>
                          <div className="border-t my-1 border-gray-100 dark:border-gray-700"></div>
                          <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('services');}} className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                            <ChartBarIcon className="w-5 h-5 mr-3 text-gray-500 dark:text-gray-400" />
                            Analysis
                          </a>
                          <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('userHistory'); }} className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                            <HistoryIcon className="w-5 h-5 mr-3 text-gray-500 dark:text-gray-400" />
                            History
                          </a>
                          <div className="border-t my-1 border-gray-100 dark:border-gray-700"></div>
                          <input type="file" accept="image/*" ref={profilePicInputRef} onChange={handleProfilePictureChange} className="hidden" />
                          <button onClick={triggerProfilePicChange} className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                              <CameraIcon className="w-5 h-5 mr-3 text-gray-500 dark:text-gray-400" />
                              Change Photo
                          </button>
                          <button onClick={toggleTheme} className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                              {theme === 'light' ? <MoonIcon className="w-5 h-5 mr-3 text-gray-500 dark:text-gray-400" /> : <SunIcon className="w-5 h-5 mr-3 text-gray-500 dark:text-gray-400" />}
                              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                          </button>
                           <button onClick={(e) => { e.preventDefault(); navigateTo('contact'); }} className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                            <ChatBubbleIcon className="w-5 h-5 mr-3 text-gray-500 dark:text-gray-400" />
                            Feedback
                          </button>
                          <div className="border-t my-1 border-gray-100 dark:border-gray-700"></div>
                          <button onClick={handleLogout} className="flex items-center w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                            Logout
                          </button>
                        </div>
                      )}
                  </div>
                </>
              ) : (
                <div className="flex items-center space-x-2">
                    <button onClick={() => navigateTo('login')} className="px-4 py-2 text-sm font-medium text-gray-300 bg-white/10 rounded-md hover:bg-white/20 transition-colors">Log In</button>
                    <button onClick={() => navigateTo('signup')} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors">Sign Up</button>
                </div>
              )}
              <button onClick={toggleFullscreen} className="text-gray-300 hover:text-white transition-colors p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-blue-900 dark:focus:ring-offset-gray-900 focus:ring-white" aria-label="Toggle fullscreen">
                {isFullscreen ? <MinimizeIcon className="w-6 h-6" /> : <FullscreenIcon className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </nav>
      </header>

      <main className="flex-grow flex">
        {renderPage()}
      </main>
      
      <footer className="bg-gray-800 text-white py-6 px-4 sm:px-6 lg:px-8">
        <div className={footerContainerClasses}>
          <p>&copy; {new Date().getFullYear()} AI Deepfake Detector. All rights reserved.</p>
          <p className="mt-1">Built with Gemini API</p>
        </div>
      </footer>

      <Modal
        isOpen={isLoginErrorModalOpen}
        onClose={() => setIsLoginErrorModalOpen(false)}
        title="Account Not Found"
        primaryActionText="Sign Up"
        onPrimaryAction={handleModalSignup}
      >
        <p className="text-sm text-gray-700">
          We couldn't find an account with the details you provided. Please check your email and password or sign up to create a new account.
        </p>
      </Modal>
    </div>
  );
}

export default App;