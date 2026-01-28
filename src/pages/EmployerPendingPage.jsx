import { Link } from 'react-router-dom';
import { Clock, Mail, Building2 } from 'lucide-react';

function EmployerPendingPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-900 to-slate-900 flex items-center justify-center px-4">
            <div className="max-w-md text-center">
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                    <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Clock className="w-10 h-10 text-yellow-400" />
                    </div>

                    <h1 className="text-2xl font-bold text-white mb-4">Registration Pending</h1>

                    <p className="text-slate-300 mb-6">
                        Thank you for registering! Your company is currently under review.
                        Our admin team will verify your details and approve your account within 24-48 hours.
                    </p>

                    <div className="bg-white/5 rounded-lg p-4 mb-6">
                        <div className="flex items-center gap-3 text-slate-300 text-sm">
                            <Mail className="w-5 h-5 text-primary-400" />
                            <span>You'll receive an email once approved</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <Link to="/login" className="btn-primary w-full inline-block">
                            Go to Login
                        </Link>
                        <Link to="/" className="btn-secondary w-full inline-block">
                            Back to Home
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default EmployerPendingPage;
