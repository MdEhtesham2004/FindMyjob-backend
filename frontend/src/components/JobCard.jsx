import { Link } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Bookmark, BookmarkCheck, Building2 } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { savedJobsAPI } from '../services/api';

function JobCard({ job, isSaved: initialSaved = false, onUnsave }) {
    const { isAuthenticated } = useAuth();
    const [isSaved, setIsSaved] = useState(initialSaved);
    const [saving, setSaving] = useState(false);

    const formatSalary = (min, max, currency = 'INR') => {
        if (!min && !max) return 'Not disclosed';
        const format = (n) => {
            if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
            if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
            return n;
        };
        if (min && max) return `${currency} ${format(min)} - ${format(max)}`;
        if (min) return `${currency} ${format(min)}+`;
        return `Up to ${currency} ${format(max)}`;
    };

    const handleSave = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!isAuthenticated || saving) return;

        setSaving(true);
        try {
            if (isSaved) {
                await savedJobsAPI.unsaveByJobId(job.id);
                setIsSaved(false);
                if (onUnsave) onUnsave(job.id);
            } else {
                await savedJobsAPI.saveJob(job.id);
                setIsSaved(true);
            }
        } catch (error) {
            console.error('Error saving job:', error);
        }
        setSaving(false);
    };

    const getJobTypeBadge = (type) => {
        const styles = {
            'full-time': 'badge-success',
            'part-time': 'badge-info',
            'contract': 'badge-warning',
            'internship': 'badge-primary',
        };
        return styles[type] || 'badge-primary';
    };

    return (
        <Link to={`/jobs/${job.id}`} className="card p-6 block hover:border-primary-300">
            <div className="flex justify-between items-start mb-4">
                <div className="flex gap-4">
                    {/* Company Logo */}
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-accent-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-6 h-6 text-primary-600" />
                    </div>

                    <div>
                        <h3 className="font-semibold text-lg text-slate-900 hover:text-primary-600 transition-colors">
                            {job.title}
                        </h3>
                        <p className="text-slate-600">
                            {job.company?.name || 'Company'}
                        </p>
                    </div>
                </div>

                {isAuthenticated && (
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className={`p-2 rounded-lg transition-colors ${isSaved
                                ? 'text-primary-600 bg-primary-50 hover:bg-primary-100'
                                : 'text-slate-400 hover:text-primary-600 hover:bg-primary-50'
                            }`}
                    >
                        {isSaved ? (
                            <BookmarkCheck className="w-5 h-5" />
                        ) : (
                            <Bookmark className="w-5 h-5" />
                        )}
                    </button>
                )}
            </div>

            {/* Info badges */}
            <div className="flex flex-wrap gap-2 mb-4">
                <span className={getJobTypeBadge(job.job_type)}>
                    {job.job_type?.replace('-', ' ')}
                </span>
                {job.is_remote && (
                    <span className="badge-info">Remote</span>
                )}
                {job.experience_level && (
                    <span className="badge bg-slate-100 text-slate-600">{job.experience_level}</span>
                )}
            </div>

            {/* Details */}
            <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                {job.location && (
                    <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {job.location}
                    </span>
                )}
                <span className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4" />
                    {formatSalary(job.salary_min, job.salary_max, job.salary_currency)}
                </span>
                <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {new Date(job.created_at).toLocaleDateString()}
                </span>
            </div>

            {/* Skills */}
            {job.skills_required?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {job.skills_required.slice(0, 4).map((skill, index) => (
                        <span key={index} className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded">
                            {skill.trim()}
                        </span>
                    ))}
                    {job.skills_required.length > 4 && (
                        <span className="text-xs px-2 py-1 text-slate-400">
                            +{job.skills_required.length - 4} more
                        </span>
                    )}
                </div>
            )}
        </Link>
    );
}

export default JobCard;
