import { Link } from 'react-router-dom';
import { Briefcase, Mail, Phone, MapPin, Github, Linkedin, Twitter } from 'lucide-react';

function Footer() {
    return (
        <footer className="bg-slate-900 text-slate-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand */}
                    <div className="col-span-1 md:col-span-2">
                        <Link to="/" className="flex items-center gap-2 mb-4">
                            <div className="bg-gradient-to-r from-primary-500 to-accent-500 text-white p-2 rounded-lg">
                                <Briefcase className="w-6 h-6" />
                            </div>
                            <span className="text-xl font-bold text-white">FindMyJobs</span>
                        </Link>
                        <p className="text-slate-400 mb-4 max-w-md">
                            Find your dream job with FindMyJobs. We connect talented professionals with top companies across India.
                        </p>
                        <div className="flex gap-4">
                            <a href="#" className="text-slate-400 hover:text-white transition-colors">
                                <Twitter className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-slate-400 hover:text-white transition-colors">
                                <Linkedin className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-slate-400 hover:text-white transition-colors">
                                <Github className="w-5 h-5" />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Quick Links</h3>
                        <ul className="space-y-2">
                            <li>
                                <Link to="/jobs" className="text-slate-400 hover:text-white transition-colors">
                                    Browse Jobs
                                </Link>
                            </li>
                            <li>
                                <Link to="/register" className="text-slate-400 hover:text-white transition-colors">
                                    Create Account
                                </Link>
                            </li>
                            <li>
                                <Link to="/login" className="text-slate-400 hover:text-white transition-colors">
                                    Login
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Contact</h3>
                        <ul className="space-y-3">
                            <li className="flex items-center gap-2 text-slate-400">
                                <Mail className="w-4 h-4" />
                                <span>support@findmyjobs.com</span>
                            </li>
                            <li className="flex items-center gap-2 text-slate-400">
                                <Phone className="w-4 h-4" />
                                <span>+91 123 456 7890</span>
                            </li>
                            <li className="flex items-center gap-2 text-slate-400">
                                <MapPin className="w-4 h-4" />
                                <span>Bangalore, India</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400">
                    <p>&copy; {new Date().getFullYear()} FindMyJobs. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
