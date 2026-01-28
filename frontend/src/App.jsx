import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import JobsPage from './pages/JobsPage';
import JobDetailPage from './pages/JobDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import ApplicationsPage from './pages/ApplicationsPage';
import SavedJobsPage from './pages/SavedJobsPage';
import ExternalJobsPage from './pages/ExternalJobsPage';
import EmployerRegisterPage from './pages/EmployerRegisterPage';
import EmployerPendingPage from './pages/EmployerPendingPage';
import EmployerDashboardPage from './pages/EmployerDashboardPage';
import EmployerJobFormPage from './pages/EmployerJobFormPage';
import ResumeMatchPage from './pages/ResumeMatchPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <Layout>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/jobs" element={<JobsPage />} />
                <Route path="/jobs/:id" element={<JobDetailPage />} />
                <Route path="/external-jobs" element={<ExternalJobsPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/resume-match" element={<ResumeMatchPage />} />

                {/* Employer Routes */}
                <Route path="/employer/register" element={<EmployerRegisterPage />} />
                <Route path="/employer/pending" element={<EmployerPendingPage />} />
                <Route
                    path="/employer/dashboard"
                    element={
                        <ProtectedRoute>
                            <EmployerDashboardPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/employer/jobs/new"
                    element={
                        <ProtectedRoute>
                            <EmployerJobFormPage />
                        </ProtectedRoute>
                    }
                />

                {/* User Routes */}
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <ProfilePage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/applications"
                    element={
                        <ProtectedRoute>
                            <ApplicationsPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/saved-jobs"
                    element={
                        <ProtectedRoute>
                            <SavedJobsPage />
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </Layout>
    );
}

export default App;
