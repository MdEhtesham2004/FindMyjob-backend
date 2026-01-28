import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Briefcase, Users, CheckCircle, ArrowRight, Sparkles } from 'lucide-react';
import { jobsAPI } from '../services/api';
import JobCard from '../components/JobCard';

function HomePage() {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [location, setLocation] = useState('');
    const [featuredJobs, setFeaturedJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadFeaturedJobs();
    }, []);

    const loadFeaturedJobs = async () => {
        try {
            const response = await jobsAPI.getFeaturedJobs();
            setFeaturedJobs(response.data.jobs);
        } catch (error) {
            console.error('Error loading jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (searchQuery) params.set('search', searchQuery);
        if (location) params.set('location', location);
        navigate(`/jobs?${params.toString()}`);
    };

    const stats = [
        { icon: Briefcase, value: '10K+', label: 'Active Jobs' },
        { icon: Users, value: '50K+', label: 'Companies' },
        { icon: CheckCircle, value: '100K+', label: 'Placements' },
    ];

    return (
        <div className="animate-fade-in">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-slate-900 via-primary-900 to-slate-900 text-white overflow-hidden">
                {/* Background decoration */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-500 rounded-full opacity-20 blur-3xl"></div>
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent-500 rounded-full opacity-20 blur-3xl"></div>
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
                    <div className="text-center max-w-4xl mx-auto">
                        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm mb-6">
                            <Sparkles className="w-4 h-4 text-accent-400" />
                            <span>Over 10,000+ jobs available</span>
                        </div>

                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                            Find Your{' '}
                            <span className="bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
                                Dream Job
                            </span>
                            <br />Today
                        </h1>

                        <p className="text-lg sm:text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
                            Connect with top companies and discover opportunities that match your skills. Your next career move starts here.
                        </p>

                        {/* Search Form */}
                        <form onSubmit={handleSearch} className="bg-white p-2 rounded-2xl shadow-2xl max-w-3xl mx-auto">
                            <div className="flex flex-col sm:flex-row gap-2">
                                <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-slate-50 rounded-xl">
                                    <Search className="w-5 h-5 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Job title, keywords..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full bg-transparent text-slate-900 placeholder-slate-400 focus:outline-none"
                                    />
                                </div>

                                <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-slate-50 rounded-xl">
                                    <MapPin className="w-5 h-5 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Location..."
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        className="w-full bg-transparent text-slate-900 placeholder-slate-400 focus:outline-none"
                                    />
                                </div>

                                <button type="submit" className="btn-primary px-8 py-3 text-base">
                                    Search Jobs
                                </button>
                            </div>
                        </form>

                        {/* Quick filters */}
                        <div className="mt-8 flex flex-wrap justify-center gap-3">
                            <span className="text-slate-400 text-sm">Popular:</span>
                            {['Remote', 'Full-time', 'Python', 'React', 'DevOps'].map((term) => (
                                <Link
                                    key={term}
                                    to={`/jobs?search=${term}`}
                                    className="text-sm px-3 py-1 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                                >
                                    {term}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-12 bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                        {stats.map((stat, index) => (
                            <div key={index} className="text-center">
                                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 rounded-xl mb-4">
                                    <stat.icon className="w-6 h-6 text-primary-600" />
                                </div>
                                <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
                                <div className="text-slate-500">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Jobs Section */}
            <section className="py-16 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Featured Jobs</h2>
                            <p className="text-slate-500 mt-1">Latest opportunities from top companies</p>
                        </div>
                        <Link to="/jobs" className="btn-secondary hidden sm:flex items-center gap-2">
                            View All Jobs
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="spinner border-primary-600"></div>
                        </div>
                    ) : featuredJobs.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {featuredJobs.map((job) => (
                                <JobCard key={job.id} job={job} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-slate-500">
                            No jobs available at the moment.
                        </div>
                    )}

                    <div className="mt-8 text-center sm:hidden">
                        <Link to="/jobs" className="btn-primary inline-flex items-center gap-2">
                            View All Jobs
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 bg-gradient-to-r from-primary-600 to-primary-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl font-bold text-white mb-4">Ready to Start Your Career Journey?</h2>
                    <p className="text-primary-100 mb-8 max-w-2xl mx-auto">
                        Create your profile, upload your resume, and start applying to thousands of jobs today.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/register" className="btn bg-white text-primary-600 hover:bg-slate-100 px-8 py-3">
                            Create Free Account
                        </Link>
                        <Link to="/jobs" className="btn border-2 border-white text-white hover:bg-white/10 px-8 py-3">
                            Browse Jobs
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default HomePage;
