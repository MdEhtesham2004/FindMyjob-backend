import { useState, useEffect } from 'react';
import { Search, MapPin, ExternalLink, Filter, Globe } from 'lucide-react';
import axios from 'axios';

function ExternalJobsPage() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [location, setLocation] = useState('');
    const [sourceFilter, setSourceFilter] = useState('');
    const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });

    const sources = ['RemoteOK', 'Arbeitnow', 'Remotive'];

    useEffect(() => { fetchJobs(); }, [sourceFilter, pagination.page]);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchQuery) params.set('search', searchQuery);
            if (location) params.set('location', location);
            if (sourceFilter) params.set('source', sourceFilter);
            params.set('page', pagination.page.toString());
            params.set('per_page', '15');

            const response = await axios.get(`/api/external-jobs?${params}`);
            setJobs(response.data.jobs);
            setPagination(p => ({ ...p, total: response.data.total, pages: response.data.pages }));
        } catch (error) {
            console.error('Error fetching jobs:', error);
        } finally { setLoading(false); }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setPagination(p => ({ ...p, page: 1 }));
        fetchJobs();
    };

    const getSourceColor = (source) => {
        const colors = {
            'RemoteOK': 'bg-emerald-100 text-emerald-700',
            'Arbeitnow': 'bg-blue-100 text-blue-700',
            'Remotive': 'bg-purple-100 text-purple-700',
        };
        return colors[source] || 'bg-gray-100 text-gray-700';
    };

    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <div className="max-w-7xl mx-auto px-4">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <Globe className="w-8 h-8 text-primary-600" />
                        <h1 className="text-2xl font-bold">Jobs Across the Web</h1>
                    </div>
                    <p className="text-slate-600">Real-time jobs from RemoteOK, Arbeitnow, Remotive - Click Apply to view the job</p>
                </div>

                {/* Search & Filters */}
                <div className="card p-4 mb-6">
                    <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
                        <div className="flex-1 min-w-[200px] flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-lg border">
                            <Search className="w-5 h-5 text-slate-400" />
                            <input type="text" placeholder="Search jobs..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-transparent focus:outline-none" />
                        </div>
                        <div className="flex-1 min-w-[200px] flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-lg border">
                            <MapPin className="w-5 h-5 text-slate-400" />
                            <input type="text" placeholder="Location..." value={location} onChange={(e) => setLocation(e.target.value)} className="w-full bg-transparent focus:outline-none" />
                        </div>
                        <select value={sourceFilter} onChange={(e) => { setSourceFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }} className="px-4 py-2 bg-slate-50 rounded-lg border">
                            <option value="">All Sources</option>
                            {sources.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <button type="submit" className="btn-primary">Search</button>
                    </form>
                </div>

                {/* Source Tags */}
                <div className="flex gap-2 mb-6 flex-wrap">
                    <button onClick={() => { setSourceFilter(''); setPagination(p => ({ ...p, page: 1 })); }} className={`px-3 py-1 rounded-full text-sm font-medium transition ${!sourceFilter ? 'bg-primary-600 text-white' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}`}>All</button>
                    {sources.map(source => (
                        <button key={source} onClick={() => { setSourceFilter(source); setPagination(p => ({ ...p, page: 1 })); }} className={`px-3 py-1 rounded-full text-sm font-medium transition ${sourceFilter === source ? 'bg-primary-600 text-white' : getSourceColor(source) + ' hover:opacity-80'}`}>{source}</button>
                    ))}
                </div>

                {/* Results Count */}
                <p className="text-slate-600 mb-4">{loading ? 'Loading...' : `${pagination.total} jobs found`}</p>

                {/* Jobs Table */}
                {loading ? (
                    <div className="flex justify-center py-12"><div className="spinner border-primary-600"></div></div>
                ) : jobs.length > 0 ? (
                    <div className="card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-slate-50 border-b">
                                    <tr>
                                        <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Job Title</th>
                                        <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Company</th>
                                        <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Location</th>
                                        <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Salary</th>
                                        <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Source</th>
                                        <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Posted</th>
                                        <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {jobs.map((job) => (
                                        <tr key={job.id} className="hover:bg-slate-50 transition">
                                            <td className="px-4 py-3">
                                                <div className="font-medium text-slate-900">{job.title}</div>
                                                <div className="text-sm text-slate-500">{job.experience}</div>
                                            </td>
                                            <td className="px-4 py-3 text-slate-700">{job.company}</td>
                                            <td className="px-4 py-3 text-slate-600">{job.location}</td>
                                            <td className="px-4 py-3 text-slate-600">{job.salary}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSourceColor(job.source)}`}>{job.source}</span>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-slate-500">{job.posted_date}</td>
                                            <td className="px-4 py-3">
                                                <a href={job.source_url} target="_blank" rel="noopener noreferrer" className="btn-primary text-sm py-1.5 px-3 inline-flex items-center gap-1">
                                                    Apply <ExternalLink className="w-3 h-3" />
                                                </a>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-12 card">
                        <Globe className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold mb-2">No jobs found</h3>
                        <p className="text-slate-500">Try adjusting your search criteria</p>
                    </div>
                )}

                {/* Pagination */}
                {pagination.pages > 1 && (
                    <div className="flex justify-center gap-2 mt-6">
                        <button onClick={() => setPagination(p => ({ ...p, page: Math.max(1, p.page - 1) }))} disabled={pagination.page === 1} className="btn-secondary disabled:opacity-50">Previous</button>
                        <span className="px-4 py-2 text-slate-600">Page {pagination.page} of {pagination.pages}</span>
                        <button onClick={() => setPagination(p => ({ ...p, page: Math.min(p.pages, p.page + 1) }))} disabled={pagination.page === pagination.pages} className="btn-secondary disabled:opacity-50">Next</button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ExternalJobsPage;
