# Employer Routes
# Handles employer registration, company management, and job posting

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, Company, Job, Application
from functools import wraps

employer_bp = Blueprint('employer', __name__, url_prefix='/api/employer')

# Employer role decorator
def employer_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        if not user or user.role not in ['employer', 'admin']:
            return jsonify({'error': 'Employer access required'}), 403
        return fn(*args, **kwargs)
    return wrapper


# Approved employer decorator
def approved_employer_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        if not user or user.role not in ['employer', 'admin']:
            return jsonify({'error': 'Employer access required'}), 403
        if user.role == 'employer':
            company = Company.query.get(user.company_id)
            if not company or not company.is_approved:
                return jsonify({'error': 'Company pending approval'}), 403
        return fn(*args, **kwargs)
    return wrapper


@employer_bp.route('/register', methods=['POST'])
def register_employer():
    """Register as an employer with company details"""
    data = request.get_json()
    
    # Validate required fields
    required = ['email', 'password', 'full_name', 'company_name']
    for field in required:
        if not data.get(field):
            return jsonify({'error': f'{field} is required'}), 400
    
    # Check if email exists
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 409
    
    # Create company first
    company = Company(
        name=data['company_name'],
        description=data.get('company_description', ''),
        website=data.get('company_website', ''),
        location=data.get('company_location', ''),
        industry=data.get('industry', ''),
        size=data.get('company_size', ''),
        is_approved=False  # Requires admin approval
    )
    db.session.add(company)
    db.session.flush()  # Get company ID
    
    # Create employer user
    user = User(
        email=data['email'],
        full_name=data['full_name'],
        phone=data.get('phone', ''),
        role='employer',
        company_id=company.id,
        is_active=True
    )
    user.set_password(data['password'])
    
    # Set company owner
    company.owner_id = None  # Will update after user is created
    
    db.session.add(user)
    db.session.commit()
    
    # Update company owner
    company.owner_id = user.id
    db.session.commit()
    
    return jsonify({
        'message': 'Employer registration successful. Pending admin approval.',
        'user': user.to_dict(),
        'company': company.to_dict()
    }), 201


@employer_bp.route('/dashboard', methods=['GET'])
@employer_required
def get_dashboard():
    """Get employer dashboard stats"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    company = Company.query.get(user.company_id)
    
    if not company:
        return jsonify({'error': 'Company not found'}), 404
    
    # Get stats
    total_jobs = Job.query.filter_by(company_id=company.id).count()
    active_jobs = Job.query.filter_by(company_id=company.id, is_active=True).count()
    total_applications = Application.query.join(Job).filter(Job.company_id == company.id).count()
    pending_applications = Application.query.join(Job).filter(
        Job.company_id == company.id, Application.status == 'pending'
    ).count()
    
    return jsonify({
        'company': company.to_dict(),
        'is_approved': company.is_approved,
        'stats': {
            'total_jobs': total_jobs,
            'active_jobs': active_jobs,
            'total_applications': total_applications,
            'pending_applications': pending_applications
        }
    }), 200


@employer_bp.route('/jobs', methods=['GET'])
@employer_required
def get_employer_jobs():
    """Get all jobs posted by employer's company"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    query = Job.query.filter_by(company_id=user.company_id)\
        .order_by(Job.created_at.desc())
    
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'jobs': [job.to_dict() for job in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    }), 200


@employer_bp.route('/jobs', methods=['POST'])
@approved_employer_required
def create_job():
    """Create a new job posting"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    data = request.get_json()
    
    if not data.get('title') or not data.get('description'):
        return jsonify({'error': 'Title and description are required'}), 400
    
    job = Job(
        title=data['title'],
        description=data['description'],
        requirements=data.get('requirements', ''),
        responsibilities=data.get('responsibilities', ''),
        salary_min=data.get('salary_min'),
        salary_max=data.get('salary_max'),
        salary_currency=data.get('salary_currency', 'INR'),
        location=data.get('location', ''),
        is_remote=data.get('is_remote', False),
        job_type=data.get('job_type', 'full-time'),
        experience_level=data.get('experience_level', ''),
        skills_required=data.get('skills_required', ''),
        company_id=user.company_id,
        posted_by=user_id,
        apply_url=data.get('apply_url', ''),
        is_active=True
    )
    
    db.session.add(job)
    db.session.commit()
    
    return jsonify({
        'message': 'Job posted successfully',
        'job': job.to_dict()
    }), 201


@employer_bp.route('/jobs/<int:job_id>', methods=['PUT'])
@approved_employer_required
def update_job(job_id):
    """Update a job posting"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    
    job = Job.query.get(job_id)
    if not job:
        return jsonify({'error': 'Job not found'}), 404
    
    if job.company_id != user.company_id:
        return jsonify({'error': 'Access denied'}), 403
    
    data = request.get_json()
    updatable = ['title', 'description', 'requirements', 'responsibilities',
                 'salary_min', 'salary_max', 'location', 'is_remote',
                 'job_type', 'experience_level', 'skills_required', 
                 'apply_url', 'is_active']
    
    for field in updatable:
        if field in data:
            setattr(job, field, data[field])
    
    db.session.commit()
    
    return jsonify({
        'message': 'Job updated successfully',
        'job': job.to_dict()
    }), 200


@employer_bp.route('/jobs/<int:job_id>', methods=['DELETE'])
@approved_employer_required
def delete_job(job_id):
    """Delete a job posting"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    
    job = Job.query.get(job_id)
    if not job:
        return jsonify({'error': 'Job not found'}), 404
    
    if job.company_id != user.company_id:
        return jsonify({'error': 'Access denied'}), 403
    
    db.session.delete(job)
    db.session.commit()
    
    return jsonify({'message': 'Job deleted successfully'}), 200


@employer_bp.route('/applications', methods=['GET'])
@employer_required
def get_applications():
    """Get all applications for employer's jobs"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    query = Application.query.join(Job)\
        .filter(Job.company_id == user.company_id)\
        .order_by(Application.applied_at.desc())
    
    # Filter by status
    status = request.args.get('status')
    if status:
        query = query.filter(Application.status == status)
    
    # Filter by job
    job_id = request.args.get('job_id', type=int)
    if job_id:
        query = query.filter(Application.job_id == job_id)
    
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'applications': [app.to_dict() for app in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    }), 200


@employer_bp.route('/applications/<int:app_id>/status', methods=['PUT'])
@approved_employer_required
def update_application_status(app_id):
    """Update application status"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    
    application = Application.query.get(app_id)
    if not application:
        return jsonify({'error': 'Application not found'}), 404
    
    # Verify the application belongs to employer's company
    if application.job.company_id != user.company_id:
        return jsonify({'error': 'Access denied'}), 403
    
    data = request.get_json()
    valid_statuses = ['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected']
    
    if data.get('status') not in valid_statuses:
        return jsonify({'error': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'}), 400
    
    application.status = data['status']
    if 'notes' in data:
        application.notes = data['notes']
    
    db.session.commit()
    
    # Send email notification
    from utils.email_service import send_status_update_email
    send_status_update_email(application, application.status)
    
    return jsonify({
        'message': 'Application status updated',
        'application': application.to_dict()
    }), 200


@employer_bp.route('/company', methods=['PUT'])
@employer_required
def update_company():
    """Update company profile"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    company = Company.query.get(user.company_id)
    
    if not company:
        return jsonify({'error': 'Company not found'}), 404
    
    data = request.get_json()
    updatable = ['name', 'description', 'website', 'location', 'industry', 'size', 'logo_url']
    
    for field in updatable:
        if field in data:
            setattr(company, field, data[field])
    
    db.session.commit()
    
    return jsonify({
        'message': 'Company updated successfully',
        'company': company.to_dict()
    }), 200
