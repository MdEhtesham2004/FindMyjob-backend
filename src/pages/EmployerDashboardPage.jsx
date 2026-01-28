import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building2, Plus, Briefcase, Users, FileText, Clock, CheckCircle, XCircle, Edit, Trash2, Eye, Mail, Phone, MapPin } from 'lucide-react';
import axios from 'axios';

function EmployerDashboardPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [dashboard, setDashboard] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('jobs');

    useEffect(() => {
        if (user?.role !== 'employer') {
            navigate('/');
            return;
        }
        fetchDashboard();
        fetchJobs();
        fetchApplications();
    }, [user]);

    const fetchDashboard = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get('/api/employer/dashboard', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setDashboard(response.data);
        } catch (error) {
            console.error('Error fetching dashboard:', error);
        }
    };

    const fetchJobs = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get('/api/employer/jobs', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setJobs(response.data.jobs);
        } catch (error) {
            console.error('Error fetching jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchApplications = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get('/api/employer/applications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setApplications(response.data.applications || []);
        } catch (error) {
            console.error('Error fetching applications:', error);
        }
    };

    const deleteJob = async (jobId) => {
        if (!confirm('Are you sure you want to delete this job?')) return;
        try {
            const token = localStorage.getItem('access_token');
            await axios.delete(`/api/employer/jobs/${jobId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setJobs(jobs.filter(j => j.id !== jobId));
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to delete job');
        }
    };

    const updateApplicationStatus = async (appId, status) => {
        try {
            const token = localStorage.getItem('access_token');
            await axios.put(`/api/employer/applications/${appId}/status`,
                { status },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            // Refresh applications
            fetchApplications();
            fetchDashboard();
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to update status');
        }
    };

    const getStatusBadgeClass = (status) => {
        const classes = {
            'pending': 'bg-yellow-100 text-yellow-700',
            'reviewed': 'bg-blue-100 text-blue-700',
            'shortlisted': 'bg-purple-100 text-purple-700',
            'accepted': 'bg-green-100 text-green-700',
            'rejected': 'bg-red-100 text-red-700'
        };
        return classes[status] || 'bg-slate-100 text-slate-700';
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner border-primary-600"></div>
            </div>
        );
    }

    // Show pending approval message
    if (dashboard && !dashboard.is_approved) {
        return (
            <div className="min-h-screen bg-slate-50 py-12 px-4">
                <div className="max-w-2xl mx-auto text-center">
                    <div className="card p-8">
                        <Clock className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
                        <h1 className="text-2xl font-bold mb-4">Pending Approval</h1>
                        <p className="text-slate-600 mb-6">
                            Your company <strong>{dashboard.company?.name}</strong> is currently under review.
                            You'll be able to post jobs once approved by our admin team.
                        </p>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <p className="text-yellow-700 text-sm">
                                Approval usually takes 24-48 hours. Please check back later.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <div className="max-w-7xl mx-auto px-4">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <Building2 className="w-8 h-8 text-primary-600" />
                            <h1 className="text-2xl font-bold">{dashboard?.company?.name}</h1>
                        </div>
                        <p className="text-slate-600">Employer Dashboard</p>
                    </div>
                    <Link to="/employer/jobs/new" className="btn-primary mt-4 md:mt-0 inline-flex items-center gap-2">
                        <Plus className="w-4 h-4" /> Post New Job
                    </Link>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="card p-5">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                                <Briefcase className="w-5 h-5 text-primary-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{dashboard?.stats?.total_jobs || 0}</p>
                                <p className="text-sm text-slate-600">Total Jobs</p>
                            </div>
                        </div>
                    </div>
                    <div className="card p-5">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                <CheckCircle className="w-5 h-5 text-green-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{dashboard?.stats?.active_jobs || 0}</p>
                                <p className="text-sm text-slate-600">Active Jobs</p>
                            </div>
                        </div>
                    </div>
                    <div className="card p-5">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                <FileText className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{dashboard?.stats?.total_applications || 0}</p>
                                <p className="text-sm text-slate-600">Applications</p>
                            </div>
                        </div>
                    </div>
                    <div className="card p-5">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                                <Clock className="w-5 h-5 text-yellow-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{dashboard?.stats?.pending_applications || 0}</p>
                                <p className="text-sm text-slate-600">Pending Review</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-4 mb-6 border-b">
                    <button onClick={() => setActiveTab('jobs')} className={`pb-3 px-2 font-medium ${activeTab === 'jobs' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-slate-500'}`}>
                        My Jobs ({jobs.length})
                    </button>
                    <button onClick={() => setActiveTab('applications')} className={`pb-3 px-2 font-medium ${activeTab === 'applications' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-slate-500'}`}>
                        Applications ({applications.length})
                    </button>
                </div>

                {/* Jobs Tab */}
                {activeTab === 'jobs' && (
                    <div className="space-y-4">
                        {jobs.length === 0 ? (
                            <div className="card p-12 text-center">
                                <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold mb-2">No jobs posted yet</h3>
                                <p className="text-slate-500 mb-4">Start hiring by posting your first job</p>
                                <Link to="/employer/jobs/new" className="btn-primary">Post Your First Job</Link>
                            </div>
                        ) : (
                            jobs.map(job => (
                                <div key={job.id} className="card p-5">
                                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                                        <div>
                                            <h3 className="font-semibold text-lg">{job.title}</h3>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                <span className="badge">{job.location || 'Remote'}</span>
                                                <span className="badge">{job.job_type}</span>
                                                <span className={`badge ${job.is_active ? 'badge-success' : 'bg-slate-100 text-slate-600'}`}>
                                                    {job.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 mt-4 md:mt-0">
                                            <Link to={`/jobs/${job.id}`} className="btn-secondary p-2" title="View">
                                                <Eye className="w-4 h-4" />
                                            </Link>
                                            <Link to={`/employer/jobs/${job.id}/edit`} className="btn-secondary p-2" title="Edit">
                                                <Edit className="w-4 h-4" />
                                            </Link>
                                            <button onClick={() => deleteJob(job.id)} className="btn-secondary p-2 text-red-600 hover:bg-red-50" title="Delete">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Applications Tab */}
                {activeTab === 'applications' && (
                    <div className="space-y-4">
                        {applications.length === 0 ? (
                            <div className="card p-12 text-center">
                                <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold mb-2">No applications yet</h3>
                                <p className="text-slate-500">Applications from candidates will appear here</p>
                            </div>
                        ) : (
                            applications.map(app => (
                                <div key={app.id} className="card p-5">
                                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-start gap-4">
                                                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                                                    <Users className="w-6 h-6 text-primary-600" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-lg">{app.user?.full_name || 'Applicant'}</h3>
                                                    <p className="text-primary-600 font-medium">{app.job?.title || 'Job'}</p>

                                                    <div className="flex flex-wrap gap-3 mt-2 text-sm text-slate-600">
                                                        {app.user?.email && (
                                                            <span className="flex items-center gap-1">
                                                                <Mail className="w-4 h-4" />
                                                                {app.user.email}
                                                            </span>
                                                        )}
                                                        {app.user?.phone && (
                                                            <span className="flex items-center gap-1">
                                                                <Phone className="w-4 h-4" />
                                                                {app.user.phone}
                                                            </span>
                                                        )}
                                                        {app.user?.location && (
                                                            <span className="flex items-center gap-1">
                                                                <MapPin className="w-4 h-4" />
                                                                {app.user.location}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {app.cover_letter && (
                                                        <p className="mt-3 text-slate-600 text-sm line-clamp-2">
                                                            {app.cover_letter}
                                                        </p>
                                                    )}

                                                    <p className="text-sm text-slate-500 mt-2">
                                                        Applied: {new Date(app.applied_at).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2 lg:items-end">
                                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeClass(app.status)}`}>
                                                {app.status?.charAt(0).toUpperCase() + app.status?.slice(1)}
                                            </span>

                                            {app.user?.resume_url && (
                                                <a
                                                    href={app.user.resume_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="btn-secondary text-sm"
                                                >
                                                    View Resume
                                                </a>
                                            )}

                                            <div className="flex gap-2 mt-2">
                                                {app.status !== 'shortlisted' && app.status !== 'accepted' && (
                                                    <button
                                                        onClick={() => updateApplicationStatus(app.id, 'shortlisted')}
                                                        className="btn-secondary text-sm text-green-600 hover:bg-green-50"
                                                    >
                                                        Shortlist
                                                    </button>
                                                )}
                                                {app.status !== 'rejected' && (
                                                    <button
                                                        onClick={() => updateApplicationStatus(app.id, 'rejected')}
                                                        className="btn-secondary text-sm text-red-600 hover:bg-red-50"
                                                    >
                                                        Reject
                                                    </button>
                                                )}
                                                {app.status === 'shortlisted' && (
                                                    <button
                                                        onClick={() => updateApplicationStatus(app.id, 'accepted')}
                                                        className="btn-primary text-sm"
                                                    >
                                                        Accept
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default EmployerDashboardPage;
