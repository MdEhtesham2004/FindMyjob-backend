# FindMyJobs - Multi-Employer Job Portal

## Architecture

```
┌─────────────────┐     ┌──────────────────┐
│ Super Admin     │────▶│ Approve/Reject   │
│ (admin/admin)   │     │ Companies        │
└─────────────────┘     └──────────────────┘
         │
         ▼
┌─────────────────┐     ┌──────────────────┐
│ Company A Login │────▶│ Post Jobs A      │
└─────────────────┘     │ View Applications│
                        └──────────────────┘
┌─────────────────┐     ┌──────────────────┐
│ Company B Login │────▶│ Post Jobs B      │
└─────────────────┘     │ View Applications│
                        └──────────────────┘
```

## User Roles

| Role | Capabilities |
|------|--------------|
| **user** | Browse jobs, apply, save jobs |
| **employer** | Post jobs, view applications (after approval) |
| **admin** | Approve companies, manage all users/jobs |

## API Endpoints

### Employer Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/employer/register` | Company + employer registration |
| GET | `/api/employer/dashboard` | Employer stats |
| GET/POST | `/api/employer/jobs` | Job CRUD |
| PUT/DELETE | `/api/employer/jobs/:id` | Update/delete job |
| GET | `/api/employer/applications` | View applications |

### Admin Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/companies` | List all companies |
| POST | `/api/admin/companies/:id/approve` | Approve company |
| POST | `/api/admin/companies/:id/reject` | Reject company |

## Frontend Pages

| Page | Path |
|------|------|
| Employer Register | `/employer/register` |
| Pending Approval | `/employer/pending` |
| Employer Dashboard | `/employer/dashboard` |
| Post New Job | `/employer/jobs/new` |
| External Jobs | `/external-jobs` |

## Quick Start

```bash
# 1. Backend (IMPORTANT: Delete old database first!)
cd d:\job-application\backend
del job_portal.db
pip install requests
python app.py

# 2. Frontend
cd d:\job-application\frontend
npm run dev

# 3. Admin (optional)
cd d:\job-application\admin  
npm run dev
```

## Default Credentials

- **Admin**: admin / admin
- **Employers**: Register at `/employer/register`
