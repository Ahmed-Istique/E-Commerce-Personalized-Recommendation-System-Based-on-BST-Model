import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { FaUser, FaSignOutAlt } from 'react-icons/fa';
import useStore from '../../store/useStore';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);

  // Load profile image from localStorage based on user role
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const storageKey = user.role === 'admin' ? 'adminProfileImage' : 'userProfileImage';
    const savedImage = localStorage.getItem(storageKey);
    setProfileImage(savedImage);

    // Listen for storage changes (e.g., when image updated in profile page)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === storageKey) {
        setProfileImage(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [isAuthenticated, user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setDropdownOpen(false);
  };

  // Base links for all authenticated users (shopping)
  const baseLinks = [{ path: '/shop', label: 'Live Demo' }];

  // Admin-only links
  const adminLinks = [
    { path: '/compare', label: 'China vs USA' },
    { path: '/dashboard', label: 'Dashboard' },
  ];

  // Determine which links to show
  const links = [...baseLinks];
  if (isAuthenticated && user?.role === 'admin') {
    links.push(...adminLinks);
  }

  // Profile link based on role
  const profilePath = user?.role === 'admin' ? '/admin-profile' : '/user-profile';

  return (
    <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b border-white/20 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo + Badge */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-sm">CR</span>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                CRCT
              </span>
            </div>
            <span className="hidden sm:inline-block text-xs bg-violet-100 text-violet-700 px-2.5 py-1 rounded-full font-medium border border-violet-200">
              Graduation Project
            </span>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center gap-1 bg-gray-50/50 rounded-full p-1 backdrop-blur-sm">
            {links.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`
                  px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200
                  ${location.pathname === link.path
                    ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md shadow-violet-200'
                    : 'text-gray-600 hover:bg-white/60 hover:text-violet-600'
                  }
                `}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side: Profile dropdown + Model status */}
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 bg-white/50 rounded-full px-3 py-1.5 hover:bg-white transition"
                >
                  {/* Avatar: show uploaded image or fallback to initial */}
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                    {profileImage ? (
                      <img
                        src={profileImage}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      user?.name?.charAt(0) || 'U'
                    )}
                  </div>
                  <span className="text-sm font-medium text-gray-700 hidden sm:inline">
                    {user?.name}
                  </span>
                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-20 border">
                    <Link
                      to={profilePath}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <FaUser className="w-4 h-4" />
                      Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                    >
                      <FaSignOutAlt className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-full text-sm font-medium bg-violet-600 text-white hover:bg-violet-700 transition-colors"
              >
                Login
              </Link>
            )}

            {/* Model status indicator */}
            <div className="flex items-center gap-2 text-sm">
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                </span>
                <span className="text-gray-600 font-medium hidden sm:inline">Model Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}