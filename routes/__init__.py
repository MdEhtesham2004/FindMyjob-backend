# Routes package initialization
from routes.auth import auth_bp
from routes.jobs import jobs_bp
from routes.applications import applications_bp
from routes.saved_jobs import saved_jobs_bp
from routes.companies import companies_bp
from routes.admin import admin_bp
from routes.upload import upload_bp
from routes.employer import employer_bp
from routes.external_jobs import external_jobs_bp
from routes.resume_matcher import resume_matcher_bp

__all__ = [
    'auth_bp',
    'jobs_bp', 
    'applications_bp',
    'saved_jobs_bp',
    'companies_bp',
    'admin_bp',
    'upload_bp',
    'employer_bp',
    'external_jobs_bp',
    'resume_matcher_bp'
]
