import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock, User, Phone, Globe, MapPin, Briefcase, Users } from 'lucide-react';
import axios from 'axios';

function EmployerRegisterPage() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        // User details
        full_name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        // Company details
        company_name: '',
        company_description: '',
        company_website: '',
        company_location: '',
        industry: '',
        company_size: ''
    });

    const industries = [
        'Technology', 'Finance', 'Healthcare', 'Education', 'E-commerce',
        'Manufacturing', 'Consulting', 'Media', 'Retail', 'Other'
    ];

    const companySizes = [
        '1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'
    ];

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const validateStep1 = () => {
        if (!formData.full_name || !formData.email || !formData.password) {
            setError('Please fill all required fields');
            return false;
        }
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return false;
        }
        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.company_name) {
            setError('Company name is required');
            return;
        }

        setLoading(true);
        try {
            await axios.post('/api/employer/register', formData);
            navigate('/employer/pending');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-900 to-slate-900 py-12 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <Building2 className="w-10 h-10 text-primary-400" />
                        <h1 className="text-3xl font-bold text-white">Employer Registration</h1>
                    </div>
                    <p className="text-slate-300">Register your company to post jobs on FindMyJobs</p>
                </div>

                {/* Progress Steps */}
                <div className="flex items-center justify-center gap-4 mb-8">
                    <div className={`flex items-center gap-2 ${step >= 1 ? 'text-primary-400' : 'text-slate-500'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-primary-600' : 'bg-slate-700'}`}>1</div>
                        <span className="hidden sm:inline">Account</span>
                    </div>
                    <div className="w-12 h-0.5 bg-slate-700"></div>
                    <div className={`flex items-center gap-2 ${step >= 2 ? 'text-primary-400' : 'text-slate-500'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-primary-600' : 'bg-slate-700'}`}>2</div>
                        <span className="hidden sm:inline">Company</span>
                    </div>
                </div>

                <div className="card p-8">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        {/* Step 1: Account Details */}
                        {step === 1 && (
                            <div className="space-y-5">
                                <h2 className="text-xl font-semibold mb-4">Account Details</h2>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Full Name *</label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                        <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} className="input pl-10" placeholder="John Doe" required />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Email *</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                        <input type="email" name="email" value={formData.email} onChange={handleChange} className="input pl-10" placeholder="you@company.com" required />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Password *</label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                            <input type="password" name="password" value={formData.password} onChange={handleChange} className="input pl-10" placeholder="••••••••" required />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Confirm Password *</label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className="input pl-10" placeholder="••••••••" required />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                        <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="input pl-10" placeholder="+91 9876543210" />
                                    </div>
                                </div>

                                <button type="button" onClick={() => validateStep1() && setStep(2)} className="btn-primary w-full">
                                    Continue to Company Details
                                </button>
                            </div>
                        )}

                        {/* Step 2: Company Details */}
                        {step === 2 && (
                            <div className="space-y-5">
                                <h2 className="text-xl font-semibold mb-4">Company Details</h2>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Company Name *</label>
                                    <div className="relative">
                                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                        <input type="text" name="company_name" value={formData.company_name} onChange={handleChange} className="input pl-10" placeholder="Your Company Name" required />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Industry</label>
                                        <div className="relative">
                                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                            <select name="industry" value={formData.industry} onChange={handleChange} className="input pl-10">
                                                <option value="">Select Industry</option>
                                                {industries.map(ind => <option key={ind} value={ind}>{ind}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Company Size</label>
                                        <div className="relative">
                                            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                            <select name="company_size" value={formData.company_size} onChange={handleChange} className="input pl-10">
                                                <option value="">Select Size</option>
                                                {companySizes.map(size => <option key={size} value={size}>{size} employees</option>)}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Website</label>
                                    <div className="relative">
                                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                        <input type="url" name="company_website" value={formData.company_website} onChange={handleChange} className="input pl-10" placeholder="https://yourcompany.com" />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Location</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                        <input type="text" name="company_location" value={formData.company_location} onChange={handleChange} className="input pl-10" placeholder="Mumbai, India" />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Company Description</label>
                                    <textarea name="company_description" value={formData.company_description} onChange={handleChange} className="input" rows={4} placeholder="Tell us about your company..." />
                                </div>

                                <div className="flex gap-4">
                                    <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1">Back</button>
                                    <button type="submit" disabled={loading} className="btn-primary flex-1">
                                        {loading ? 'Registering...' : 'Register Company'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </form>

                    <p className="text-center text-slate-600 mt-6">
                        Already have an account? <Link to="/login" className="text-primary-600 hover:underline">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default EmployerRegisterPage;
