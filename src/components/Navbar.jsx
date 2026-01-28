import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, Briefcase, User, LogOut, Heart, FileText, Sparkles } from 'lucide-react';
import { useState } from 'react';

function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="bg-white shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    {/* Logo */}
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center gap-2">
                            <div className="bg-gradient-to-r from-primary-600 to-accent-500 text-white p-2 rounded-lg">
                                <Briefcase className="w-6 h-6" />
                            </div>
                            <span className="text-xl font-bold text-gradient">FindMyJobs</span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-6">
                        <Link to="/jobs" className="text-slate-600 hover:text-primary-600 font-medium transition-colors">
                            Browse Jobs
                        </Link>
                        <Link to="/external-jobs" className="text-slate-600 hover:text-primary-600 font-medium transition-colors">
                            Jobs Across Web
                        </Link>

                        {isAuthenticated ? (
                            <>
                                <Link to="/saved-jobs" className="text-slate-600 hover:text-primary-600 font-medium transition-colors flex items-center gap-1">
                                    <Heart className="w-4 h-4" />
                                    Saved
                                </Link>
                                <Link to="/resume-match" className="text-slate-600 hover:text-primary-600 font-medium transition-colors flex items-center gap-1">
                                    <Sparkles className="w-4 h-4 text-purple-500" />
                                    AI Match
                                </Link>
                                <Link to="/applications" className="text-slate-600 hover:text-primary-600 font-medium transition-colors flex items-center gap-1">
                                    <FileText className="w-4 h-4" />
                                    Applications
                                </Link>

                                {/* Employer Dashboard Link - visible for employers */}
                                {user?.role === 'employer' && (
                                    <Link to="/employer/dashboard" className="text-primary-600 hover:text-primary-700 font-medium transition-colors flex items-center gap-1 bg-primary-50 px-3 py-1 rounded-lg">
                                        <Briefcase className="w-4 h-4" />
                                        Dashboard
                                    </Link>
                                )}

                                {/* User dropdown */}
                                <div className="relative group">
                                    <button className="flex items-center gap-2 text-slate-600 hover:text-primary-600 font-medium">
                                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                                            <User className="w-4 h-4 text-primary-600" />
                                        </div>
                                        <span>{user?.full_name?.split(' ')[0]}</span>
                                    </button>

                                    <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                        <Link to="/profile" className="block px-4 py-2 text-slate-600 hover:bg-slate-50 hover:text-primary-600">
                                            My Profile
                                        </Link>
                                        {user?.role === 'employer' && (
                                            <Link to="/employer/dashboard" className="block px-4 py-2 text-slate-600 hover:bg-slate-50 hover:text-primary-600">
                                                Employer Dashboard
                                            </Link>
                                        )}
                                        <button
                                            onClick={handleLogout}
                                            className="w-full text-left px-4 py-2 text-slate-600 hover:bg-slate-50 hover:text-red-600 flex items-center gap-2"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/employer/register" className="text-slate-600 hover:text-primary-600 font-medium transition-colors">
                                    For Employers
                                </Link>
                                <Link to="/login" className="btn-secondary">
                                    Login
                                </Link>
                                <Link to="/register" className="btn-primary">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="text-slate-600 hover:text-primary-600"
                        >
                            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile menu */}
            {isMenuOpen && (
                <div className="md:hidden border-t border-slate-200 bg-white">
                    <div className="px-4 py-4 space-y-3">
                        <Link
                            to="/jobs"
                            className="block text-slate-600 hover:text-primary-600 font-medium"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Browse Jobs
                        </Link>

                        {isAuthenticated ? (
                            <>
                                <Link
                                    to="/saved-jobs"
                                    className="block text-slate-600 hover:text-primary-600 font-medium"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    Saved Jobs
                                </Link>
                                <Link
                                    to="/applications"
                                    className="block text-slate-600 hover:text-primary-600 font-medium"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    Applications
                                </Link>
                                <Link
                                    to="/profile"
                                    className="block text-slate-600 hover:text-primary-600 font-medium"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    Profile
                                </Link>
                                <button
                                    onClick={() => {
                                        handleLogout();
                                        setIsMenuOpen(false);
                                    }}
                                    className="block text-red-600 font-medium"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <div className="flex gap-3 pt-2">
                                <Link to="/login" className="btn-secondary flex-1 text-center" onClick={() => setIsMenuOpen(false)}>
                                    Login
                                </Link>
                                <Link to="/register" className="btn-primary flex-1 text-center" onClick={() => setIsMenuOpen(false)}>
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}

export default Navbar;
