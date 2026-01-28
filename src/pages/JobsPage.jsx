import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, Filter, X, Briefcase } from 'lucide-react';
import { jobsAPI } from '../services/api';
import JobCard from '../components/JobCard';

function JobsPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({});
    const [showFilters, setShowFilters] = useState(false);

    // Filters
    const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
    const [location, setLocation] = useState(searchParams.get('location') || '');
    const [jobType, setJobType] = useState(searchParams.get('job_type') || '');
    const [isRemote, setIsRemote] = useState(searchParams.get('is_remote') === 'true');
    const [experience, setExperience] = useState(searchParams.get('experience') || '');

    useEffect(() => {
        loadJobs();
    }, [searchParams]);

    const loadJobs = async () => {
        setLoading(true);
        try {
            const params = Object.fromEntries(searchParams);
            const response = await jobsAPI.getJobs(params);
            setJobs(response.data.jobs);
            setPagination({
                total: response.data.total,
                pages: response.data.pages,
                currentPage: response.data.current_page,
                hasNext: response.data.has_next,
                hasPrev: response.data.has_prev,
            });
        } catch (error) {
            console.error('Error loading jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        updateFilters();
    };

    const updateFilters = () => {
        const params = new URLSearchParams();
        if (searchQuery) params.set('search', searchQuery);
        if (location) params.set('location', location);
        if (jobType) params.set('job_type', jobType);
        if (isRemote) params.set('is_remote', 'true');
        if (experience) params.set('experience', experience);
        params.set('page', '1');
        setSearchParams(params);
        setShowFilters(false);
    };

    const clearFilters = () => {
        setSearchQuery('');
        setLocation('');
        setJobType('');
        setIsRemote(false);
        setExperience('');
        setSearchParams({});
    };

    const goToPage = (page) => {
        const params = new URLSearchParams(searchParams);
        params.set('page', page.toString());
        setSearchParams(params);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const hasActiveFilters = searchQuery || location || jobType || isRemote || experience;

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Search Header */}
            <div className="bg-white border-b border-slate-200 sticky top-16 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1 flex items-center gap-3 px-4 py-2.5 bg-slate-50 rounded-lg border border-slate-200">
                            <Search className="w-5 h-5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search jobs..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-transparent text-slate-900 placeholder-slate-400 focus:outline-none"
                            />
                        </div>

                        <div className="flex-1 sm:max-w-xs flex items-center gap-3 px-4 py-2.5 bg-slate-50 rounded-lg border border-slate-200">
                            <MapPin className="w-5 h-5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Location..."
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="w-full bg-transparent text-slate-900 placeholder-slate-400 focus:outline-none"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowFilters(!showFilters)}
                            className={`btn-secondary flex items-center gap-2 ${hasActiveFilters ? 'border-primary-500 text-primary-600' : ''}`}
                        >
                            <Filter className="w-4 h-4" />
                            Filters
                            {hasActiveFilters && (
                                <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                            )}
                        </button>

                        <button type="submit" className="btn-primary">
                            Search
                        </button>
                    </form>

                    {/* Expandable Filters */}
                    {showFilters && (
                        <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                            <div className="flex flex-wrap gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Job Type</label>
                                    <select
                                        value={jobType}
                                        onChange={(e) => setJobType(e.target.value)}
                                        className="input py-2"
                                    >
                                        <option value="">All Types</option>
                                        <option value="full-time">Full-time</option>
                                        <option value="part-time">Part-time</option>
                                        <option value="contract">Contract</option>
                                        <option value="internship">Internship</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Experience</label>
                                    <select
                                        value={experience}
                                        onChange={(e) => setExperience(e.target.value)}
                                        className="input py-2"
                                    >
                                        <option value="">All Levels</option>
                                        <option value="entry">Entry Level</option>
                                        <option value="mid">Mid Level</option>
                                        <option value="senior">Senior</option>
                                        <option value="lead">Lead</option>
                                    </select>
                                </div>

                                <div className="flex items-end">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={isRemote}
                                            onChange={(e) => setIsRemote(e.target.checked)}
                                            className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                                        />
                                        <span className="text-sm font-medium text-slate-700">Remote Only</span>
                                    </label>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-4">
                                <button onClick={updateFilters} className="btn-primary">
                                    Apply Filters
                                </button>
                                {hasActiveFilters && (
                                    <button onClick={clearFilters} className="btn-ghost text-red-600">
                                        <X className="w-4 h-4 mr-1" />
                                        Clear All
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Results */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Results count */}
                <div className="flex justify-between items-center mb-6">
                    <p className="text-slate-600">
                        {loading ? 'Loading...' : `${pagination.total || 0} jobs found`}
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="spinner border-primary-600"></div>
                    </div>
                ) : jobs.length > 0 ? (
                    <>
                        <div className="space-y-4">
                            {jobs.map((job) => (
                                <JobCard key={job.id} job={job} />
                            ))}
                        </div>

                        {/* Pagination */}
                        {pagination.pages > 1 && (
                            <div className="flex justify-center gap-2 mt-8">
                                <button
                                    onClick={() => goToPage(pagination.currentPage - 1)}
                                    disabled={!pagination.hasPrev}
                                    className="btn-secondary disabled:opacity-50"
                                >
                                    Previous
                                </button>

                                <span className="px-4 py-2 text-slate-600">
                                    Page {pagination.currentPage} of {pagination.pages}
                                </span>

                                <button
                                    onClick={() => goToPage(pagination.currentPage + 1)}
                                    disabled={!pagination.hasNext}
                                    className="btn-secondary disabled:opacity-50"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="text-center py-16">
                        <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-slate-700 mb-2">No jobs found</h3>
                        <p className="text-slate-500 mb-4">Try adjusting your search filters</p>
                        {hasActiveFilters && (
                            <button onClick={clearFilters} className="btn-primary">
                                Clear Filters
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default JobsPage;
