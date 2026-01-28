import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI, uploadAPI } from '../services/api';
import { User, Mail, Phone, MapPin, FileText, Upload, Save, AlertCircle, CheckCircle } from 'lucide-react';

function ProfilePage() {
    const { user, updateUser } = useAuth();
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [uploading, setUploading] = useState(false);

    const [formData, setFormData] = useState({
        full_name: '', phone: '', bio: '', location: '', skills: '',
    });

    useEffect(() => {
        if (user) {
            setFormData({
                full_name: user.full_name || '',
                phone: user.phone || '',
                bio: user.bio || '',
                location: user.location || '',
                skills: Array.isArray(user.skills) ? user.skills.join(', ') : (user.skills || ''),
            });
        }
    }, [user]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            const response = await authAPI.updateProfile({
                ...formData,
                skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
            });
            updateUser(response.data.user);
            setMessage({ type: 'success', text: 'Profile updated!' });
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.error || 'Update failed' });
        }
        setLoading(false);
    };

    const handleResumeUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploading(true);
        try {
            const response = await uploadAPI.uploadResume(file);
            updateUser({ ...user, resume_url: response.data.url });
            setMessage({ type: 'success', text: 'Resume uploaded!' });
        } catch (error) {
            setMessage({ type: 'error', text: 'Upload failed' });
        }
        setUploading(false);
    };

    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <div className="max-w-3xl mx-auto px-4">
                <h1 className="text-2xl font-bold mb-8">My Profile</h1>
                {message.text && (
                    <div className={`mb-6 p-4 rounded-lg flex gap-2 ${message.type === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                        {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                        <span>{message.text}</span>
                    </div>
                )}
                <div className="card p-6 mb-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Full Name</label>
                                <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} className="input" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Email</label>
                                <input type="email" value={user?.email || ''} className="input bg-slate-50" disabled />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Phone</label>
                                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="input" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Location</label>
                                <input type="text" name="location" value={formData.location} onChange={handleChange} className="input" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Bio</label>
                            <textarea name="bio" value={formData.bio} onChange={handleChange} className="input" rows={3} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Skills (comma-separated)</label>
                            <input type="text" name="skills" value={formData.skills} onChange={handleChange} className="input" />
                        </div>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Saving...' : <><Save className="w-4 h-4 mr-2" />Save</>}
                        </button>
                    </form>
                </div>
                <div className="card p-6">
                    <h2 className="font-semibold mb-4">Resume</h2>
                    <div className="flex items-center gap-4">
                        <div className="flex-1">
                            {user?.resume_url ? (
                                <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                                    <FileText className="w-5 h-5 text-green-600" />
                                    <span className="text-green-700">Resume uploaded</span>
                                </div>
                            ) : (
                                <div className="p-3 bg-slate-50 rounded-lg text-slate-500">No resume</div>
                            )}
                        </div>
                        <label className="btn-secondary cursor-pointer">
                            <Upload className="w-4 h-4 mr-2" />{uploading ? 'Uploading...' : 'Upload'}
                            <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} className="hidden" disabled={uploading} />
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProfilePage;
