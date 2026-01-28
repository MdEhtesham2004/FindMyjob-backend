
Feature	Current Implementation
Admin Panel	✅ Yes, single admin account (admin/admin)
Who Posts Jobs	Only the admin manually creates jobs
External Jobs	Fetched from real APIs (RemoteOK, etc.) - read-only display
Job Providers Register	❌ Not currently supported


┌─────────────────┐     ┌──────────────────┐
│  Admin Panel    │────▶│ Internal Jobs DB │ (Admin creates jobs)
└─────────────────┘     └──────────────────┘
                                 │
                                 ▼
┌─────────────────┐     ┌──────────────────┐
│ External APIs   │────▶│ Jobs Across Web  │ (Read-only from APIs)
│ RemoteOK, etc   │     │ Page             │
└─────────────────┘     └──────────────────┘

multi-employer portal 

┌─────────────────┐     ┌──────────────────┐
│ Super Admin     │────▶│ Manage Companies │
└─────────────────┘     └──────────────────┘
         │
         ▼
┌─────────────────┐     ┌──────────────────┐
│ Company A Login │────▶│ Post Jobs A      │
└─────────────────┘     └──────────────────┘
┌─────────────────┐     ┌──────────────────┐
│ Company B Login │────▶│ Post Jobs B      │
└─────────────────┘     └──────────────────┘


Role	What They Can Do
Job Seeker	Browse jobs, apply, save jobs
Employer	Post jobs, manage applications (after admin approval)
Super Admin	Approve companies, manage everything



# 1. Recreate database (required)
cd d:\job-application\backend
del job_portal.db
pip install requests
python app.py

# 2. Frontend
cd d:\job-application\frontend
npm run dev