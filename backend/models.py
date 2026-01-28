# Database Models
from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    """User model for job seekers and admins"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20))
    role = db.Column(db.String(20), default='user')  # 'user', 'employer', or 'admin'
    company_id = db.Column(db.Integer, db.ForeignKey('companies.id'))  # For employers
    resume_url = db.Column(db.String(255))
    bio = db.Column(db.Text)
    location = db.Column(db.String(100))
    skills = db.Column(db.Text)  # Comma-separated skills
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    applications = db.relationship('Application', backref='applicant', lazy='dynamic')
    saved_jobs = db.relationship('SavedJob', backref='user', lazy='dynamic')
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'full_name': self.full_name,
            'phone': self.phone,
            'role': self.role,
            'resume_url': self.resume_url,
            'bio': self.bio,
            'location': self.location,
            'skills': self.skills.split(',') if self.skills else [],
            'is_active': self.is_active,
            'company_id': self.company_id,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Company(db.Model):
    """Company model for employers"""
    __tablename__ = 'companies'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    logo_url = db.Column(db.String(255))
    website = db.Column(db.String(255))
    location = db.Column(db.String(100))
    industry = db.Column(db.String(100))
    size = db.Column(db.String(50))  # e.g., '1-50', '51-200', '201-500'
    is_approved = db.Column(db.Boolean, default=False)  # Admin approval required
    owner_id = db.Column(db.Integer, db.ForeignKey('users.id'))  # Company owner
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    jobs = db.relationship('Job', backref='company', lazy='dynamic')
    owner = db.relationship('User', backref='owned_company', foreign_keys=[owner_id])
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'logo_url': self.logo_url,
            'website': self.website,
            'location': self.location,
            'industry': self.industry,
            'size': self.size,
            'is_approved': self.is_approved,
            'owner_id': self.owner_id,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Job(db.Model):
    """Job listing model"""
    __tablename__ = 'jobs'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=False)
    requirements = db.Column(db.Text)
    responsibilities = db.Column(db.Text)
    salary_min = db.Column(db.Integer)
    salary_max = db.Column(db.Integer)
    salary_currency = db.Column(db.String(10), default='INR')
    location = db.Column(db.String(100))
    is_remote = db.Column(db.Boolean, default=False)
    job_type = db.Column(db.String(50), default='full-time')  # full-time, part-time, contract, internship
    experience_level = db.Column(db.String(50))  # entry, mid, senior, lead
    skills_required = db.Column(db.Text)  # Comma-separated skills
    company_id = db.Column(db.Integer, db.ForeignKey('companies.id'))
    posted_by = db.Column(db.Integer, db.ForeignKey('users.id'))
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    expires_at = db.Column(db.DateTime)
    apply_url = db.Column(db.String(500))  # External URL for applying to job
    
    # Relationships
    applications = db.relationship('Application', backref='job', lazy='dynamic')
    saved_by = db.relationship('SavedJob', backref='job', lazy='dynamic')
    
    def to_dict(self, include_company=True):
        data = {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'requirements': self.requirements,
            'responsibilities': self.responsibilities,
            'salary_min': self.salary_min,
            'salary_max': self.salary_max,
            'salary_currency': self.salary_currency,
            'location': self.location,
            'is_remote': self.is_remote,
            'job_type': self.job_type,
            'experience_level': self.experience_level,
            'skills_required': self.skills_required.split(',') if self.skills_required else [],
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'expires_at': self.expires_at.isoformat() if self.expires_at else None,
            'apply_url': self.apply_url,
            'applications_count': self.applications.count()
        }
        if include_company and self.company:
            data['company'] = self.company.to_dict()
        return data


class Application(db.Model):
    """Job application model"""
    __tablename__ = 'applications'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    job_id = db.Column(db.Integer, db.ForeignKey('jobs.id'), nullable=False)
    cover_letter = db.Column(db.Text)
    resume_url = db.Column(db.String(255))
    status = db.Column(db.String(50), default='pending')  # pending, reviewed, shortlisted, accepted, rejected
    notes = db.Column(db.Text)  # Admin notes
    applied_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self, include_job=True, include_user=True):
        data = {
            'id': self.id,
            'user_id': self.user_id,
            'job_id': self.job_id,
            'cover_letter': self.cover_letter,
            'resume_url': self.resume_url,
            'status': self.status,
            'notes': self.notes,
            'applied_at': self.applied_at.isoformat() if self.applied_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
        if include_job and self.job:
            data['job'] = self.job.to_dict(include_company=True)
        if include_user and self.applicant:
            data['user'] = {
                'id': self.applicant.id,
                'full_name': self.applicant.full_name,
                'email': self.applicant.email
            }
        return data


class SavedJob(db.Model):
    """Saved/bookmarked jobs model"""
    __tablename__ = 'saved_jobs'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    job_id = db.Column(db.Integer, db.ForeignKey('jobs.id'), nullable=False)
    saved_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    __table_args__ = (
        db.UniqueConstraint('user_id', 'job_id', name='unique_saved_job'),
    )
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'job_id': self.job_id,
            'job': self.job.to_dict() if self.job else None,
            'saved_at': self.saved_at.isoformat() if self.saved_at else None
        }
