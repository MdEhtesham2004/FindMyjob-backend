import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { savedJobsAPI } from '../services/api';
import { Heart } from 'lucide-react';
import JobCard from '../components/JobCard';

function SavedJobsPage() {
    const [savedJobs, setSavedJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadSavedJobs(); }, []);

    const loadSavedJobs = async () => {
        try {
            const response = await savedJobsAPI.getSavedJobs({});
            setSavedJobs(response.data.saved_jobs);
        } catch (error) {
            console.error('Error:', error);
        } finally { setLoading(false); }
    };

    const handleUnsave = (jobId) => {
        setSavedJobs(savedJobs.filter(sj => sj.job_id !== jobId));
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center"><div className="spinner border-primary-600"></div></div>;
    }

    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-2xl font-bold mb-8">Saved Jobs</h1>
                {savedJobs.length === 0 ? (
                    <div className="text-center py-16 card">
                        <Heart className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold mb-2">No saved jobs</h3>
                        <p className="text-slate-500 mb-4">Save jobs to view them later</p>
                        <Link to="/jobs" className="btn-primary">Browse Jobs</Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {savedJobs.map((savedJob) => (
                            <JobCard key={savedJob.id} job={savedJob.job} isSaved={true} onUnsave={handleUnsave} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default SavedJobsPage;
