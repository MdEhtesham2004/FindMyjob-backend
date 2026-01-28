import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
    MapPin, Clock, DollarSign, Building2, Briefcase,
    ArrowLeft, Bookmark, BookmarkCheck, Share2, ExternalLink,
    CheckCircle, Send
} from 'lucide-react';
import { jobsAPI, savedJobsAPI, applicationsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function JobDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSaved, setIsSaved] = useState(false);
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [applying, setApplying] = useState(false);
    const [applied, setApplied] = useState(false);
    const [coverLetter, setCoverLetter] = useState('');

    useEffect(() => {
        loadJob();
        if (isAuthenticated) {
            checkIfSaved();
        }
    }, [id, isAuthenticated]);

    const loadJob = async () => {
        try {
            const response = await jobsAPI.getJob(id);
            setJob(response.data);
        } catch (error) {
            console.error('Error loading job:', error);
            navigate('/jobs');
        } finally {
            setLoading(false);
        }
    };

    const checkIfSaved = async () => {
        try {
            const response = await savedJobsAPI.checkIfSaved(id);
            setIsSaved(response.data.is_saved);
        } catch (error) {
            console.error('Error checking saved status:', error);
        }
    };

    const handleSave = async () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        try {
            if (isSaved) {
                await savedJobsAPI.unsaveByJobId(id);
                setIsSaved(false);
            } else {
                await savedJobsAPI.saveJob(id);
                setIsSaved(true);
            }
        } catch (error) {
            console.error('Error saving job:', error);
        }
    };

    const handleApply = async (e) => {
        e.preventDefault();
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        setApplying(true);
        try {
            await applicationsAPI.apply({
                job_id: parseInt(id),
                cover_letter: coverLetter,
            });
            setApplied(true);
            setShowApplyModal(false);
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to apply');
        } finally {
            setApplying(false);
        }
    };

    const formatSalary = (min, max, currency = 'INR') => {
        if (!min && !max) return 'Not disclosed';
        const format = (n) => {
            if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
            if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
            return n;
        };
        if (min && max) return `${currency} ${format(min)} - ${format(max)} per year`;
        if (min) return `${currency} ${format(min)}+ per year`;
        return `Up to ${currency} ${format(max)} per year`;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner border-primary-600"></div>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-slate-700 mb-2">Job not found</h2>
                    <Link to="/jobs" className="btn-primary">Browse Jobs</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <Link to="/jobs" className="inline-flex items-center gap-2 text-slate-600 hover:text-primary-600 mb-6">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Jobs
                    </Link>

                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                        <div className="flex gap-4">
                            <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-accent-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                <Building2 className="w-8 h-8 text-primary-600" />
                            </div>

                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{job.title}</h1>
                                <p className="text-lg text-slate-600 mt-1">{job.company?.name}</p>

                                <div className="flex flex-wrap gap-3 mt-3">
                                    <span className="badge-success">{job.job_type?.replace('-', ' ')}</span>
                                    {job.is_remote && <span className="badge-info">Remote</span>}
                                    {job.experience_level && (
                                        <span className="badge bg-slate-100 text-slate-600">{job.experience_level}</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={handleSave}
                                className={`btn-secondary ${isSaved ? 'border-primary-500 text-primary-600' : ''}`}
                            >
                                {isSaved ? (
                                    <><BookmarkCheck className="w-4 h-4 mr-2" /> Saved</>
                                ) : (
                                    <><Bookmark className="w-4 h-4 mr-2" /> Save</>
                                )}
                            </button>

                            {applied ? (
                                <button className="btn-accent" disabled>
                                    <CheckCircle className="w-4 h-4 mr-2" /> Applied
                                </button>
                            ) : job.apply_url ? (
                                <a
                                    href={job.apply_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-primary inline-flex items-center"
                                >
                                    <ExternalLink className="w-4 h-4 mr-2" /> Apply on Company Site
                                </a>
                            ) : (
                                <button
                                    onClick={() => setShowApplyModal(true)}
                                    className="btn-primary"
                                >
                                    <Send className="w-4 h-4 mr-2" /> Apply Now
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card p-6">
                            <h2 className="text-xl font-semibold mb-4">Job Description</h2>
                            <div className="prose prose-slate max-w-none">
                                <p className="text-slate-600 whitespace-pre-line">{job.description}</p>
                            </div>
                        </div>

                        {job.requirements && (
                            <div className="card p-6">
                                <h2 className="text-xl font-semibold mb-4">Requirements</h2>
                                <p className="text-slate-600 whitespace-pre-line">{job.requirements}</p>
                            </div>
                        )}

                        {job.responsibilities && (
                            <div className="card p-6">
                                <h2 className="text-xl font-semibold mb-4">Responsibilities</h2>
                                <p className="text-slate-600 whitespace-pre-line">{job.responsibilities}</p>
                            </div>
                        )}

                        {job.skills_required?.length > 0 && (
                            <div className="card p-6">
                                <h2 className="text-xl font-semibold mb-4">Skills Required</h2>
                                <div className="flex flex-wrap gap-2">
                                    {job.skills_required.map((skill, index) => (
                                        <span key={index} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-lg text-sm">
                                            {skill.trim()}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <div className="card p-6">
                            <h3 className="font-semibold mb-4">Job Overview</h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 text-slate-600">
                                    <MapPin className="w-5 h-5 text-slate-400" />
                                    <span>{job.location || 'Not specified'}</span>
                                </div>
                                <div className="flex items-center gap-3 text-slate-600">
                                    <DollarSign className="w-5 h-5 text-slate-400" />
                                    <span>{formatSalary(job.salary_min, job.salary_max, job.salary_currency)}</span>
                                </div>
                                <div className="flex items-center gap-3 text-slate-600">
                                    <Briefcase className="w-5 h-5 text-slate-400" />
                                    <span>{job.job_type?.replace('-', ' ')}</span>
                                </div>
                                <div className="flex items-center gap-3 text-slate-600">
                                    <Clock className="w-5 h-5 text-slate-400" />
                                    <span>Posted {new Date(job.created_at).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>

                        {job.company && (
                            <div className="card p-6">
                                <h3 className="font-semibold mb-4">About Company</h3>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-accent-100 rounded-lg flex items-center justify-center">
                                        <Building2 className="w-6 h-6 text-primary-600" />
                                    </div>
                                    <div>
                                        <h4 className="font-medium">{job.company.name}</h4>
                                        <p className="text-sm text-slate-500">{job.company.industry}</p>
                                    </div>
                                </div>
                                {job.company.description && (
                                    <p className="text-sm text-slate-600 mb-4">{job.company.description}</p>
                                )}
                                {job.company.website && (
                                    <a
                                        href={job.company.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary-600 hover:underline text-sm flex items-center gap-1"
                                    >
                                        Visit Website <ExternalLink className="w-3 h-3" />
                                    </a>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Apply Modal */}
            {showApplyModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-lg w-full p-6">
                        <h2 className="text-xl font-semibold mb-4">Apply for {job.title}</h2>

                        <form onSubmit={handleApply}>
                            <div className="mb-4">
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        Cover Letter (Optional)
                                    </label>
                                    <button
                                        type="button"
                                        onClick={async () => {
                                            const btn = document.getElementById('ai-btn');
                                            btn.disabled = true;
                                            btn.innerHTML = '<span class="animate-spin inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full mr-2"></span> Writing...';

                                            try {
                                                const token = localStorage.getItem('access_token');
                                                const formData = new FormData();
                                                formData.append('job_title', job.title);
                                                formData.append('company_name', job.company?.name);
                                                formData.append('job_description', job.description);

                                                // If resume file is selected, append it
                                                const fileInput = document.getElementById('resume-upload');
                                                if (fileInput && fileInput.files[0]) {
                                                    formData.append('resume', fileInput.files[0]);
                                                }

                                                const res = await fetch('/api/resume-match/generate-cover-letter', {
                                                    method: 'POST',
                                                    headers: {
                                                        'Authorization': `Bearer ${token}`
                                                        // Content-Type not needed for FormData
                                                    },
                                                    body: formData
                                                });
                                                const data = await res.json();
                                                if (data.cover_letter) {
                                                    setCoverLetter(data.cover_letter);
                                                } else {
                                                    alert('Could not generate cover letter. ' + (data.error || ''));
                                                }
                                            } catch (e) {
                                                console.error(e);
                                                alert('Failed to connect to AI service');
                                            } finally {
                                                btn.disabled = false;
                                                btn.innerHTML = '<svg class="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg> Generate with AI';
                                            }
                                        }}
                                        id="ai-btn"
                                        className="text-xs bg-purple-100 text-purple-700 hover:bg-purple-200 px-3 py-1.5 rounded-full flex items-center transition-colors font-medium border border-purple-200"
                                    >
                                        <div className="mr-1">✨</div> Generate with AI
                                    </button>
                                </div>
                                <div className="mb-3">
                                    <label className="block text-xs font-medium text-slate-500 mb-1">
                                        Upload Resume for specific details (Optional)
                                    </label>
                                    <input
                                        type="file"
                                        id="resume-upload"
                                        accept=".pdf,.docx"
                                        className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                                    />
                                </div>
                                <textarea
                                    value={coverLetter}
                                    onChange={(e) => setCoverLetter(e.target.value)}
                                    className="input text-sm"
                                    rows={8}
                                    placeholder="Tell us why you're a great fit for this role... or use AI to write it for you!"
                                />
                            </div>

                            <div className="flex gap-3 justify-end">
                                <button
                                    type="button"
                                    onClick={() => setShowApplyModal(false)}
                                    className="btn-secondary"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={applying}
                                >
                                    {applying ? 'Submitting...' : 'Submit Application'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default JobDetailPage;
