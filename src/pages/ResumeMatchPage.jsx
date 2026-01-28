import { useState } from 'react';
import { Upload, FileText, Briefcase, MapPin, Building2, Star, ExternalLink, Loader2, Sparkles, X, CheckCircle } from 'lucide-react';
import axios from 'axios';

function ResumeMatchPage() {
    const [file, setFile] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const [loading, setLoading] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [extractedData, setExtractedData] = useState(null);
    const [matchedJobs, setMatchedJobs] = useState({ jobs: [], smart_links: [] });
    const [error, setError] = useState('');
    const [step, setStep] = useState(1); // 1: Upload, 2: Skills Review, 3: Results

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    };

    const handleFileSelect = (selectedFile) => {
        const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
        const allowedExtensions = ['.pdf', '.docx', '.txt'];

        const extension = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();

        if (!allowedExtensions.includes(extension)) {
            setError('Please upload a PDF, DOCX, or TXT file');
            return;
        }

        setFile(selectedFile);
        setError('');
    };

    const analyzeResume = async () => {
        if (!file) return;

        setAnalyzing(true);
        setError('');

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await axios.post('/api/resume-match/analyze', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setExtractedData(response.data.extracted_data);
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to analyze resume');
        } finally {
            setAnalyzing(false);
        }
    };

    const findMatchingJobs = async () => {
        if (!extractedData) return;

        setLoading(true);
        setError('');

        try {
            const response = await axios.post('/api/resume-match/match-jobs', {
                skills: extractedData.skills || [],
                job_titles: extractedData.job_titles || []
            });

            setMatchedJobs(response.data);
            setStep(3);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to find matching jobs');
        } finally {
            setLoading(false);
        }
    };

    const resetAll = () => {
        setFile(null);
        setExtractedData(null);
        setMatchedJobs({ jobs: [], smart_links: [] });
        setStep(1);
        setError('');
    };

    const removeSkill = (skillToRemove) => {
        setExtractedData({
            ...extractedData,
            skills: extractedData.skills.filter(s => s !== skillToRemove)
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-primary-50 py-12">
            <div className="max-w-5xl mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-600 to-accent-500 text-white px-4 py-2 rounded-full mb-4">
                        <Sparkles className="w-5 h-5" />
                        <span className="font-medium">AI-Powered Job Matching</span>
                    </div>
                    <h1 className="text-4xl font-bold text-slate-800 mb-3">Find Your Perfect Job</h1>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                        Upload your resume and let AI analyze your skills to find matching opportunities from worldwide job boards
                    </p>
                </div>

                {/* Progress Steps */}
                <div className="flex justify-center mb-10">
                    <div className="flex items-center gap-4">
                        {[1, 2, 3].map((s) => (
                            <div key={s} className="flex items-center gap-2">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${step >= s
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-slate-200 text-slate-500'
                                    }`}>
                                    {step > s ? <CheckCircle className="w-5 h-5" /> : s}
                                </div>
                                <span className={`font-medium ${step >= s ? 'text-primary-600' : 'text-slate-400'}`}>
                                    {s === 1 ? 'Upload' : s === 2 ? 'Review Skills' : 'Find Jobs'}
                                </span>
                                {s < 3 && <div className={`w-12 h-1 rounded ${step > s ? 'bg-primary-600' : 'bg-slate-200'}`} />}
                            </div>
                        ))}
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-center">
                        {error}
                    </div>
                )}

                {/* Step 1: Upload Resume */}
                {step === 1 && (
                    <div className="card p-8 max-w-2xl mx-auto">
                        <div
                            className={`border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer ${dragActive
                                ? 'border-primary-500 bg-primary-50'
                                : file
                                    ? 'border-green-500 bg-green-50'
                                    : 'border-slate-300 hover:border-primary-400'
                                }`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                            onClick={() => document.getElementById('file-input').click()}
                        >
                            <input
                                id="file-input"
                                type="file"
                                accept=".pdf,.docx,.txt"
                                onChange={(e) => e.target.files[0] && handleFileSelect(e.target.files[0])}
                                className="hidden"
                            />

                            {file ? (
                                <div className="flex flex-col items-center">
                                    <FileText className="w-16 h-16 text-green-500 mb-4" />
                                    <p className="text-lg font-semibold text-green-700">{file.name}</p>
                                    <p className="text-sm text-slate-500 mt-1">
                                        {(file.size / 1024).toFixed(1)} KB
                                    </p>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setFile(null); }}
                                        className="mt-4 text-red-600 hover:text-red-700 flex items-center gap-1"
                                    >
                                        <X className="w-4 h-4" /> Remove
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center">
                                    <Upload className="w-16 h-16 text-slate-400 mb-4" />
                                    <p className="text-xl font-semibold text-slate-700 mb-2">
                                        Drop your resume here
                                    </p>
                                    <p className="text-slate-500">or click to browse</p>
                                    <p className="text-sm text-slate-400 mt-4">
                                        Supports PDF, DOCX, TXT (Max 5MB)
                                    </p>
                                </div>
                            )}
                        </div>

                        {file && (
                            <button
                                onClick={analyzeResume}
                                disabled={analyzing}
                                className="btn-primary w-full mt-6 py-3 flex items-center justify-center gap-2"
                            >
                                {analyzing ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Analyzing with AI...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-5 h-5" />
                                        Analyze Resume
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                )}

                {/* Step 2: Review Extracted Skills */}
                {step === 2 && extractedData && (
                    <div className="card p-8 max-w-2xl mx-auto">
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                            <Sparkles className="w-6 h-6 text-primary-600" />
                            AI Extracted Skills
                        </h2>

                        <div className="space-y-6">
                            {/* Skills */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Technical & Soft Skills
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {extractedData.skills?.map((skill, idx) => (
                                        <span
                                            key={idx}
                                            className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 text-primary-700 rounded-full"
                                        >
                                            {skill}
                                            <button
                                                onClick={() => removeSkill(skill)}
                                                className="hover:text-red-600"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </span>
                                    ))}
                                    {(!extractedData.skills || extractedData.skills.length === 0) && (
                                        <span className="text-slate-500">No skills detected</span>
                                    )}
                                </div>
                            </div>

                            {/* Job Titles */}
                            {extractedData.job_titles?.length > 0 && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Suitable Job Titles
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {extractedData.job_titles.map((title, idx) => (
                                            <span key={idx} className="px-3 py-1 bg-accent-100 text-accent-700 rounded-full">
                                                {title}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Experience */}
                            {extractedData.experience_years > 0 && (
                                <div className="flex items-center gap-2 text-slate-600">
                                    <Star className="w-5 h-5 text-yellow-500" />
                                    <span>Estimated {extractedData.experience_years} years of experience</span>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-4 mt-8">
                            <button onClick={resetAll} className="btn-secondary flex-1">
                                Start Over
                            </button>
                            <button
                                onClick={findMatchingJobs}
                                disabled={loading}
                                className="btn-primary flex-1 flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Finding Jobs...
                                    </>
                                ) : (
                                    <>
                                        <Briefcase className="w-5 h-5" />
                                        Find Matching Jobs
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 3: Matching Jobs Results */}
                {step === 3 && (
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold">
                                {matchedJobs.jobs?.length || 0} Matching Jobs Worldwide
                            </h2>
                            <button onClick={resetAll} className="btn-secondary">
                                New Search
                            </button>
                        </div>

                        {(!matchedJobs.jobs || matchedJobs.jobs.length === 0) ? (
                            <div className="card p-12 text-center">
                                <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold mb-2">No matching jobs found</h3>
                                <p className="text-slate-500">Try adjusting your skills or upload a different resume</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {matchedJobs.jobs.map((job) => (
                                    <div key={job.id} className="card p-6 hover:shadow-lg transition-shadow">
                                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-start gap-4">
                                                    <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-accent-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                        <Building2 className="w-6 h-6 text-primary-600" />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-semibold text-lg text-slate-800">{job.title}</h3>
                                                        <p className="text-primary-600 font-medium">{job.company}</p>
                                                        <div className="flex flex-wrap gap-2 mt-2 text-sm text-slate-600">
                                                            <span className="flex items-center gap-1">
                                                                <MapPin className="w-4 h-4" />
                                                                {job.location || 'Remote'}
                                                            </span>
                                                            <span className="badge bg-slate-100">{job.source}</span>
                                                        </div>
                                                        {job.salary && job.salary !== 'Not disclosed' && (
                                                            <p className="text-green-600 font-medium mt-2">{job.salary}</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col items-end gap-2">
                                                <div className={`px-4 py-2 rounded-full font-bold ${job.match_score >= 80
                                                    ? 'bg-green-100 text-green-700'
                                                    : job.match_score >= 50
                                                        ? 'bg-yellow-100 text-yellow-700'
                                                        : 'bg-slate-100 text-slate-700'
                                                    }`}>
                                                    {job.match_score}% Match
                                                </div>
                                                {job.url && (
                                                    <a
                                                        href={job.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="btn-primary text-sm flex items-center gap-1"
                                                    >
                                                        Apply <ExternalLink className="w-4 h-4" />
                                                    </a>
                                                )}
                                            </div>
                                        </div>

                                        {/* Tags */}
                                        {job.tags && job.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mt-4">
                                                {job.tags.slice(0, 6).map((tag, idx) => (
                                                    <span key={idx} className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded">
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}


                        {/* Local Jobs Smart Links */}
                        <div className="mt-12 bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                            <div className="flex items-center gap-2 mb-4">
                                <MapPin className="w-5 h-5 text-purple-600" />
                                <h3 className="text-xl font-bold text-slate-800">Explore Local Jobs in Hyderabad</h3>
                            </div>
                            <p className="text-slate-600 mb-6">
                                Can't find enough matches? Use these smart links to instantly search top portals based on your extracted skills.
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                                {(matchedJobs.smart_links || []).map((link, idx) => (
                                    <a
                                        key={idx}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-100 shadow-sm text-lg font-bold text-primary-700">
                                                {link.name[0]}
                                            </div>
                                            <span className="font-semibold text-slate-700 group-hover:text-primary-700">
                                                {link.name}
                                            </span>
                                        </div>
                                        <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-primary-500" />
                                    </a>
                                ))}
                                {(!matchedJobs.smart_links) && (
                                    <div className="col-span-full text-center text-slate-500 py-4">
                                        Loading smart links...
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )
                }
            </div >
        </div >
    );
}

export default ResumeMatchPage;
