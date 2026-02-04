import { useState, useRef, useEffect } from 'react';
import { Menu, X, LogOut, User, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AuthModal } from './auth/AuthModal';
import { supabase } from '../lib/supabase';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function Navigation({ currentPage, onNavigate }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const [supportDropdownOpen, setSupportDropdownOpen] = useState(false);
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
  const [partnershipsDropdownOpen, setPartnershipsDropdownOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [userHasJustAuthenticated, setUserHasJustAuthenticated] = useState(false);
  const { user, profile, signOut } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const toolsDropdownRef = useRef<HTMLDivElement>(null);
  const supportDropdownRef = useRef<HTMLDivElement>(null);
  const aboutDropdownRef = useRef<HTMLDivElement>(null);
  const partnershipsDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
      if (toolsDropdownRef.current && !toolsDropdownRef.current.contains(event.target as Node)) {
        setToolsDropdownOpen(false);
      }
      if (supportDropdownRef.current && !supportDropdownRef.current.contains(event.target as Node)) {
        setSupportDropdownOpen(false);
      }
      if (aboutDropdownRef.current && !aboutDropdownRef.current.contains(event.target as Node)) {
        setAboutDropdownOpen(false);
      }
      if (partnershipsDropdownRef.current && !partnershipsDropdownRef.current.contains(event.target as Node)) {
        setPartnershipsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (userHasJustAuthenticated) {
      const refreshSession = async () => {
        await supabase.auth.getSession();
        setUserHasJustAuthenticated(false);
      };
      refreshSession();
    }
  }, [userHasJustAuthenticated]);

  const handleAuthClick = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
    setMobileMenuOpen(false);
  };

  const handleAuthSuccess = () => {
    setAuthModalOpen(false);
    setUserHasJustAuthenticated(true);
  };

  const handleNavigate = (page: string) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    setDropdownOpen(false);
    setToolsDropdownOpen(false);
    setSupportDropdownOpen(false);
    setAboutDropdownOpen(false);
    setPartnershipsDropdownOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    onNavigate('home');
    setMobileMenuOpen(false);
  };

  return (
    <>
      <nav className="bg-white/95 backdrop-blur-sm shadow-sm border-b border-sand-300 relative z-[10000]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-44">
            <div className="flex items-center">
              <Link
                to="/"
                className="flex items-center space-x-3 hover:opacity-80 transition-opacity group"
                aria-label="MindAtlas Home"
              >
                <img
                  src="/image.png"
                  alt="MindAtlas Integration Logo"
                  className="w-16 h-16 object-contain"
                />
                <div className="flex flex-col">
                  <span className="text-3xl font-bold text-forest-900 leading-tight">
                    MindAtlas
                  </span>
                  <span className="text-sm text-forest-600 -mt-1">
                    Integration
                  </span>
                </div>
              </Link>
            </div>

            <div className="hidden md:flex items-center space-x-6">
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-1 text-forest-900 hover:text-eucalyptus-600 transition-colors font-semibold text-lg"
                >
                  <span>Begin Your Journey</span>
                  <ChevronDown size={22} className={`transform transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute left-0 mt-2 w-64 bg-white rounded-lg shadow-2xl border-2 border-forest-900/20 py-2 z-[9999] max-h-[70vh] overflow-y-auto" style={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)', WebkitOverflowScrolling: 'touch' }}>
                    <button
                      onClick={() => handleNavigate('getting-started')}
                      className="block w-full text-left px-4 py-2 text-forest-900 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors font-medium"
                    >
                      Getting Started Guide
                    </button>
                    <div className="border-t border-sand-300 my-2"></div>
                    <button
                      onClick={() => handleNavigate('preparation')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Preparation
                    </button>
                    <button
                      onClick={() => handleNavigate('integration')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Integration
                    </button>
                    <button
                      onClick={() => handleNavigate('facilitators')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Meet My Facilitators
                    </button>
                  </div>
                )}
              </div>

              <div className="relative" ref={toolsDropdownRef}>
                <button
                  onClick={() => setToolsDropdownOpen(!toolsDropdownOpen)}
                  className="flex items-center space-x-1 text-forest-900 hover:text-eucalyptus-600 transition-colors font-semibold text-lg"
                >
                  <span>Tools</span>
                  <ChevronDown size={22} className={`transform transition-transform ${toolsDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {toolsDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-64 bg-white rounded-lg shadow-2xl border-2 border-forest-900/20 py-2 z-[9999] max-h-[70vh] overflow-y-auto" style={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)', WebkitOverflowScrolling: 'touch' }}>
                    <button
                      onClick={() => handleNavigate('tools')}
                      className="block w-full text-left px-4 py-2.5 text-eucalyptus-600 font-semibold hover:bg-eucalyptus-50 transition-colors border-b border-sand-200"
                    >
                      View All Tools
                    </button>
                    <button
                      onClick={() => handleNavigate('interactive-prompts')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Interactive Journalling
                    </button>
                    <button
                      onClick={() => handleNavigate('modality-matcher')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Modality Matcher
                    </button>
                    <button
                      onClick={() => handleNavigate('id-core-beliefs')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Core Belief Identifier
                    </button>
                    <button
                      onClick={() => handleNavigate('mood-tracker')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Mood Tracker
                    </button>
                    <button
                      onClick={() => handleNavigate('goals')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Goals
                    </button>
                    <button
                      onClick={() => handleNavigate('message-facilitator')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Message Facilitator
                    </button>
                  </div>
                )}
              </div>

              <div className="relative" ref={supportDropdownRef}>
                <button
                  onClick={() => setSupportDropdownOpen(!supportDropdownOpen)}
                  className="flex items-center space-x-1 text-forest-900 hover:text-eucalyptus-600 transition-colors font-semibold text-lg"
                >
                  <span>Support</span>
                  <ChevronDown size={22} className={`transform transition-transform ${supportDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {supportDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-64 bg-white rounded-lg shadow-2xl border-2 border-forest-900/20 py-2 z-[9999] max-h-[70vh] overflow-y-auto" style={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)', WebkitOverflowScrolling: 'touch' }}>
                    <button
                      onClick={() => handleNavigate('peer-circles-info')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Peer Circles
                    </button>
                    <button
                      onClick={() => handleNavigate('one-on-one')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      1:1 Sessions
                    </button>
                    <button
                      onClick={() => handleNavigate('challenges')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Challenges
                    </button>
                  </div>
                )}
              </div>

              <div className="relative" ref={aboutDropdownRef}>
                <button
                  onClick={() => setAboutDropdownOpen(!aboutDropdownOpen)}
                  className="flex items-center space-x-1 text-forest-900 hover:text-eucalyptus-600 transition-colors font-semibold text-lg"
                >
                  <span>About</span>
                  <ChevronDown size={22} className={`transform transition-transform ${aboutDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {aboutDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-64 bg-white rounded-lg shadow-2xl border-2 border-forest-900/20 py-2 z-[9999] max-h-[70vh] overflow-y-auto" style={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)', WebkitOverflowScrolling: 'touch' }}>
                    <button
                      onClick={() => handleNavigate('mission')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Mission
                    </button>
                    <button
                      onClick={() => handleNavigate('resources')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Resources
                    </button>
                    <button
                      onClick={() => handleNavigate('facilitators')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Team
                    </button>
                    <button
                      onClick={() => handleNavigate('faq')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      FAQ
                    </button>
                    <button
                      onClick={() => handleNavigate('pricing')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Pricing
                    </button>
                  </div>
                )}
              </div>

              <div className="relative" ref={partnershipsDropdownRef}>
                <button
                  onClick={() => setPartnershipsDropdownOpen(!partnershipsDropdownOpen)}
                  className="flex items-center space-x-1 text-forest-900 hover:text-eucalyptus-600 transition-colors font-semibold text-lg"
                >
                  <span>Partnerships</span>
                  <ChevronDown size={22} className={`transform transition-transform ${partnershipsDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {partnershipsDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-64 bg-white rounded-lg shadow-2xl border-2 border-forest-900/20 py-2 z-[9999] max-h-[70vh] overflow-y-auto" style={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)', WebkitOverflowScrolling: 'touch' }}>
                    <button
                      onClick={() => handleNavigate('partnerships')}
                      className="block w-full text-left px-4 py-2 text-forest-900 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors font-medium"
                    >
                      Partner With Us
                    </button>
                    <div className="border-t border-sand-300 my-2"></div>
                    <button
                      onClick={() => handleNavigate('partner-referral')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Submit a Referral
                    </button>
                    <div className="border-t border-sand-300 my-2"></div>
                    <button
                      onClick={() => handleNavigate('partnership-login')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Facilitator Portal
                    </button>
                    <button
                      onClick={() => handleNavigate('partnership-login')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Clinic Portal
                    </button>
                    <button
                      onClick={() => handleNavigate('partnership-login')}
                      className="block w-full text-left px-4 py-2 text-forest-800 hover:bg-eucalyptus-50 hover:text-eucalyptus-600 transition-colors"
                    >
                      Admin Portal
                    </button>
                  </div>
                )}
              </div>

              {user && (
                <button
                  onClick={() => {
                    if (profile?.role === 'admin') {
                      handleNavigate('admin-dashboard');
                    } else if (profile?.role === 'clinic') {
                      handleNavigate('clinic-dashboard');
                    } else if (profile?.role === 'facilitator') {
                      handleNavigate('facilitator-dashboard');
                    } else {
                      handleNavigate('hub');
                    }
                  }}
                  className={`${
                    ['hub', 'admin-dashboard', 'clinic-dashboard', 'facilitator-dashboard'].includes(currentPage)
                      ? 'text-eucalyptus-600'
                      : 'text-mist-700'
                  } hover:text-eucalyptus-600 transition-colors font-medium text-lg`}
                >
                  {profile?.role === 'admin' && 'Admin Dashboard'}
                  {profile?.role === 'clinic' && 'Clinic Dashboard'}
                  {profile?.role === 'facilitator' && 'Facilitator Dashboard'}
                  {profile?.role === 'client' && 'My Hub'}
                  {!profile?.role && 'My Hub'}
                </button>
              )}

              {user ? (
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => handleNavigate('profile-settings')}
                    className="text-base text-mist-600 hover:text-eucalyptus-600 transition-colors flex items-center"
                  >
                    <User size={18} className="mr-1" />
                    {profile?.full_name || 'User'}
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center text-mist-700 hover:text-clay-700 transition-colors text-base"
                  >
                    <LogOut size={20} className="mr-1" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => handleAuthClick('login')}
                    className="text-mist-700 hover:text-eucalyptus-600 transition-colors text-lg font-medium"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => handleAuthClick('register')}
                    className="bg-amber-600 text-white px-5 py-2.5 rounded-md hover:bg-amber-700 transition-colors shadow-sm text-lg font-medium"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </div>

            <div className="md:hidden flex items-center">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-mist-700 hover:text-eucalyptus-600"
              >
                {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-sand-300 animate-slide-in max-h-[80vh] overflow-y-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
            <div className="px-2 pt-2 pb-3 space-y-1">
              <div className="px-3 py-2 text-sm font-semibold text-forest-900">
                Begin Your Journey
              </div>
              <button
                onClick={() => handleNavigate('getting-started')}
                className="block w-full text-left px-3 py-2 pl-6 text-forest-800 hover:bg-eucalyptus-100 rounded-md font-medium"
              >
                Getting Started Guide
              </button>
              <div className="border-t border-sand-200 my-2 ml-6"></div>
              <button
                onClick={() => handleNavigate('preparation')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Preparation
              </button>
              <button
                onClick={() => handleNavigate('integration')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Integration
              </button>
              <button
                onClick={() => handleNavigate('facilitators')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Meet My Facilitators
              </button>

              <div className="border-t border-sand-300 my-2"></div>

              <div className="px-3 py-2 text-sm font-semibold text-forest-900">
                Tools
              </div>
              <button
                onClick={() => handleNavigate('tools')}
                className="block w-full text-left px-3 py-2 pl-6 text-eucalyptus-600 hover:bg-eucalyptus-100 rounded-md font-semibold"
              >
                View All Tools
              </button>
              <div className="border-t border-sand-200 my-2 ml-6"></div>
              <button
                onClick={() => handleNavigate('interactive-prompts')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Interactive Journalling
              </button>
              <button
                onClick={() => handleNavigate('modality-matcher')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Modality Matcher
              </button>
              <button
                onClick={() => handleNavigate('id-core-beliefs')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Core Belief Identifier
              </button>
              <button
                onClick={() => handleNavigate('mood-tracker')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Mood Tracker
              </button>
              <button
                onClick={() => handleNavigate('goals')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Goals
              </button>
              <button
                onClick={() => handleNavigate('message-facilitator')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Message Facilitator
              </button>

              <div className="border-t border-sand-300 my-2"></div>

              <div className="px-3 py-2 text-sm font-semibold text-forest-900">
                Support
              </div>
              <button
                onClick={() => handleNavigate('peer-circles-info')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Peer Circles
              </button>
              <button
                onClick={() => handleNavigate('one-on-one')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                1:1 Sessions
              </button>
              <button
                onClick={() => handleNavigate('challenges')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Challenges
              </button>

              <div className="border-t border-sand-300 my-2"></div>

              <div className="px-3 py-2 text-sm font-semibold text-forest-900">
                About
              </div>
              <button
                onClick={() => handleNavigate('mission')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Mission
              </button>
              <button
                onClick={() => handleNavigate('resources')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Resources
              </button>
              <button
                onClick={() => handleNavigate('facilitators')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Team
              </button>
              <button
                onClick={() => handleNavigate('faq')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                FAQ
              </button>
              <button
                onClick={() => handleNavigate('pricing')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Pricing
              </button>

              <div className="border-t border-sand-300 my-2"></div>

              <div className="px-3 py-2 text-sm font-semibold text-forest-900">
                Partnerships
              </div>
              <button
                onClick={() => handleNavigate('partnerships')}
                className="block w-full text-left px-3 py-2 pl-6 text-forest-800 hover:bg-eucalyptus-100 rounded-md font-medium"
              >
                Partner With Us
              </button>
              <button
                onClick={() => handleNavigate('partner-referral')}
                className="block w-full text-left px-3 py-2 pl-6 text-forest-800 hover:bg-eucalyptus-100 rounded-md"
              >
                Submit a Referral
              </button>
              <div className="border-t border-sand-200 my-2 ml-6"></div>
              <button
                onClick={() => handleNavigate('partnership-login')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Facilitator Portal
              </button>
              <button
                onClick={() => handleNavigate('partnership-login')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Clinic Portal
              </button>
              <button
                onClick={() => handleNavigate('partnership-login')}
                className="block w-full text-left px-3 py-2 pl-6 text-mist-700 hover:bg-sand-100 rounded-md"
              >
                Admin Portal
              </button>
              {user && (
                <>
                  <div className="border-t border-sand-300 my-2"></div>
                  <button
                    onClick={() => {
                      if (profile?.role === 'admin') {
                        handleNavigate('admin-dashboard');
                      } else if (profile?.role === 'clinic') {
                        handleNavigate('clinic-dashboard');
                      } else if (profile?.role === 'facilitator') {
                        handleNavigate('facilitator-dashboard');
                      } else {
                        handleNavigate('hub');
                      }
                    }}
                    className="block w-full text-left px-3 py-2 text-mist-700 hover:bg-sand-100 rounded-md"
                  >
                    {profile?.role === 'admin' && 'Admin Dashboard'}
                    {profile?.role === 'clinic' && 'Clinic Dashboard'}
                    {profile?.role === 'facilitator' && 'Facilitator Dashboard'}
                    {profile?.role === 'client' && 'My Hub'}
                    {!profile?.role && 'My Hub'}
                  </button>
                </>
              )}

              <div className="border-t border-sand-300 my-2"></div>

              {user ? (
                <>
                  <button
                    onClick={() => handleNavigate('profile-settings')}
                    className="block w-full text-left px-3 py-2 text-mist-700 hover:bg-sand-100 rounded-md"
                  >
                    Settings ({profile?.full_name || 'User'})
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="block w-full text-left px-3 py-2 text-clay-700 hover:bg-sand-100 rounded-md"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => handleAuthClick('login')}
                    className="block w-full text-left px-3 py-2 text-mist-700 hover:bg-sand-100 rounded-md"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => handleAuthClick('register')}
                    className="block w-full text-left px-3 py-2 bg-amber-600 text-white hover:bg-amber-700 rounded-md"
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
        onSuccess={handleAuthSuccess}
        onNavigate={onNavigate}
      />
    </>
  );
}
