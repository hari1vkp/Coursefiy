import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface NavigationProps {
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  backTo?: string;
}

const Navigation: React.FC<NavigationProps> = ({ 
  title = 'Courseify', 
  subtitle, 
  showBackButton = false, 
  backTo = '/dashboard' 
}) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <header className="glass-card-dark mb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          <div className="flex items-center space-x-4">
            {showBackButton && (
              <Link
                to={backTo}
                className="text-cambridge-blue hover:text-paynes-gray transition-colors"
                title="Go back"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
            )}
            <div>
              <h1 className="text-3xl font-bold text-seasalt">{title}</h1>
              {subtitle && <p className="text-mint-green">{subtitle}</p>}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Navigation Links */}
            <nav className="hidden md:flex items-center space-x-4">
              <Link
                to="/dashboard"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/dashboard')
                    ? 'bg-mint-green bg-opacity-30 text-seasalt'
                    : 'text-cambridge-blue hover:text-seasalt hover:bg-mint-green hover:bg-opacity-20'
                }`}
              >
                Dashboard
              </Link>
              <Link
                to="/create-course"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/create-course')
                    ? 'bg-mint-green bg-opacity-30 text-seasalt'
                    : 'text-cambridge-blue hover:text-seasalt hover:bg-mint-green hover:bg-opacity-20'
                }`}
              >
                Create Course
              </Link>
            </nav>

            {/* User Info */}
            {user && (
              <span className="text-sm text-mint-green hidden sm:block">
                {user.email}
              </span>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-md text-cambridge-blue hover:text-seasalt hover:bg-mint-green hover:bg-opacity-20"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="btn-danger"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-mint-green border-opacity-30">
            <div className="px-4 py-3 space-y-1">
              <Link
                to="/dashboard"
                className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  isActive('/dashboard')
                    ? 'bg-mint-green bg-opacity-30 text-seasalt'
                    : 'text-cambridge-blue hover:text-seasalt hover:bg-mint-green hover:bg-opacity-20'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                to="/create-course"
                className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  isActive('/create-course')
                    ? 'bg-mint-green bg-opacity-30 text-seasalt'
                    : 'text-cambridge-blue hover:text-seasalt hover:bg-mint-green hover:bg-opacity-20'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Create Course
              </Link>
              {user && (
                <div className="px-3 py-2 text-sm text-mint-green border-t border-mint-green border-opacity-30 mt-2 pt-2">
                  {user.email}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navigation;