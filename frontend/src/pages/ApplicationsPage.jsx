import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationsAPI } from '../services/api';
import { FileText, Clock, CheckCircle, XCircle, Eye, Briefcase } from 'lucide-react';

function ApplicationsPage() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadApplications(); }, []);

    const loadApplications = async () => {
        try {
            const response = await applicationsAPI.getMyApplications({});
            setApplications(response.data.applications);
        } catch (error) {
            console.error('Error:', error);
        } finally { setLoading(false); }
    };

    const getStatusBadge = (status) => {
        const styles = {
            pending: 'badge-warning',
            reviewed: 'badge-info',
            shortlisted: 'badge-primary',
            accepted: 'badge-success',
            rejected: 'badge-error',
        };
        return styles[status] || 'badge-primary';
    };

    const getStatusIcon = (status) => {
        if (status === 'accepted') return <CheckCircle className="w-4 h-4" />;
        if (status === 'rejected') return <XCircle className="w-4 h-4" />;
        return <Clock className="w-4 h-4" />;
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center"><div className="spinner border-primary-600"></div></div>;
    }

    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-2xl font-bold mb-8">My Applications</h1>
                {applications.length === 0 ? (
                    <div className="text-center py-16 card">
                        <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold mb-2">No applications yet</h3>
                        <p className="text-slate-500 mb-4">Start applying to jobs</p>
                        <Link to="/jobs" className="btn-primary">Browse Jobs</Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {applications.map((app) => (
                            <div key={app.id} className="card p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <Link to={`/jobs/${app.job_id}`} className="text-lg font-semibold hover:text-primary-600">
                                            {app.job?.title}
                                        </Link>
                                        <p className="text-slate-600">{app.job?.company?.name}</p>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-4 h-4" />
                                                Applied {new Date(app.applied_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                    <span className={`${getStatusBadge(app.status)} flex items-center gap-1`}>
                                        {getStatusIcon(app.status)}
                                        {app.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default ApplicationsPage;
