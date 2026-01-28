import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, MapPin, DollarSign, Clock, FileText, Link as LinkIcon } from 'lucide-react';
import axios from 'axios';

function EmployerJobFormPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        requirements: '',
        responsibilities: '',
        location: '',
        is_remote: false,
        job_type: 'full-time',
        experience_level: 'mid',
        salary_min: '',
        salary_max: '',
        skills_required: '',
        apply_url: ''
    });

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title || !formData.description) {
            setError('Title and description are required');
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            await axios.post('/api/employer/jobs', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            navigate('/employer/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create job');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <div className="max-w-3xl mx-auto px-4">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold">Post a New Job</h1>
                    <p className="text-slate-600">Fill in the details to post a new job listing</p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <div className="card p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <Briefcase className="w-5 h-5 text-primary-600" /> Basic Information
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Job Title *</label>
                                <input type="text" name="title" value={formData.title} onChange={handleChange} className="input" placeholder="e.g. Senior Software Engineer" required />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Job Type</label>
                                    <select name="job_type" value={formData.job_type} onChange={handleChange} className="input">
                                        <option value="full-time">Full-time</option>
                                        <option value="part-time">Part-time</option>
                                        <option value="contract">Contract</option>
                                        <option value="internship">Internship</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Experience Level</label>
                                    <select name="experience_level" value={formData.experience_level} onChange={handleChange} className="input">
                                        <option value="entry">Entry Level</option>
                                        <option value="mid">Mid Level</option>
                                        <option value="senior">Senior Level</option>
                                        <option value="lead">Lead/Manager</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Location */}
                    <div className="card p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-primary-600" /> Location
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Location</label>
                                <input type="text" name="location" value={formData.location} onChange={handleChange} className="input" placeholder="e.g. Mumbai, India" />
                            </div>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" name="is_remote" checked={formData.is_remote} onChange={handleChange} className="w-4 h-4 rounded border-slate-300" />
                                <span className="text-sm text-slate-700">This is a remote position</span>
                            </label>
                        </div>
                    </div>

                    {/* Salary */}
                    <div className="card p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <DollarSign className="w-5 h-5 text-primary-600" /> Compensation
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Minimum Salary (₹)</label>
                                <input type="number" name="salary_min" value={formData.salary_min} onChange={handleChange} className="input" placeholder="e.g. 500000" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Maximum Salary (₹)</label>
                                <input type="number" name="salary_max" value={formData.salary_max} onChange={handleChange} className="input" placeholder="e.g. 1000000" />
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="card p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-primary-600" /> Job Details
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Description *</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} className="input" rows={5} placeholder="Describe the role, responsibilities, and what makes this opportunity exciting..." required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Requirements</label>
                                <textarea name="requirements" value={formData.requirements} onChange={handleChange} className="input" rows={4} placeholder="List the required qualifications, skills, and experience..." />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Skills Required (comma-separated)</label>
                                <input type="text" name="skills_required" value={formData.skills_required} onChange={handleChange} className="input" placeholder="e.g. React, Node.js, Python, AWS" />
                            </div>
                        </div>
                    </div>

                    {/* External Apply URL */}
                    <div className="card p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <LinkIcon className="w-5 h-5 text-primary-600" /> Application Settings
                        </h2>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">External Apply URL (Optional)</label>
                            <input type="url" name="apply_url" value={formData.apply_url} onChange={handleChange} className="input" placeholder="https://yourcompany.com/careers/apply" />
                            <p className="text-sm text-slate-500 mt-1">Leave empty to receive applications through FindMyJobs</p>
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="flex gap-4">
                        <button type="button" onClick={() => navigate('/employer/dashboard')} className="btn-secondary flex-1">Cancel</button>
                        <button type="submit" disabled={loading} className="btn-primary flex-1">
                            {loading ? 'Posting...' : 'Post Job'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default EmployerJobFormPage;
