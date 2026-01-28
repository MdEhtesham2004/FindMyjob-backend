# FindMyJob - AI-Powered Job Application Portal

FindMyJob is a comprehensive job search and application platform connecting candidates with local and global opportunities. It leverages Artificial Intelligence to streamline the hiring process.

## 🌟 Key Features

### For Candidates
*   **AI Resume Matching**: Upload your resume to extract skills and find matching jobs instantly.
*   **Smart Local Search**: One-click integration with Naukri, LinkedIn, and Indeed for local opportunities (e.g., Hyderabad).
*   **AI Cover Letter Generator**: Generate personalized cover letters based on your resume and the specific job description.
*   **Real-time Notifications**: Receive email alerts for application status updates.

### For Employers
*   **Job Posting**: Create and manage job listings with detailed requirements.
*   **Applicant Dashboard**: View applicants, download resumes, and shortlist candidates.
*   **Status Management**: Update application statuses (Shortlisted, Rejected, Accepted) which triggers automated emails.

### For Admins
*   **User Management**: Manage users, employers, and companies.
*   **Analytics**: (Planned) View platform usage and trends.

## 🛠️ Tech Stack

### Frontend
*   **React** (Vite): Fast, modern UI library.
*   **Tailwind CSS**: Utility-first styling for a beautiful, responsive design.
*   **Lucide React**: Modern and clean icons.

### Backend
*   **Flask** (Python): Lightweight and flexible backend framework.
*   **Flask-SQLAlchemy**: ORM for database interactions.
*   **Flask-JWT-Extended**: Secure authentication.
*   **Flask-Mail**: Email services.

### AI & External Services
*   **OpenRouter (Grok-3 API)**: Powers the Resume Matching and Cover Letter generation.
*   **PostgreSQL**: (Production) Robust relational database.
*   **SQLite**: (Development) Simple file-based database.

## 📂 Project Structure

*   `frontend/`: React application (Candidate & Employer views).
*   `backend/`: Flask API server.
*   `admin/`: React Admin Dashboard.

## 🚀 Getting Started

### Backend
```bash
cd backend
pip install -r requirements.txt
flask run
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Admin
```bash
cd admin
npm install
npm run dev
```
