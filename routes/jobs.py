# Jobs Routes
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Job, Company, User
from routes.auth import admin_required
from sqlalchemy import or_

jobs_bp = Blueprint('jobs', __name__, url_prefix='/api/jobs')

@jobs_bp.route('', methods=['GET'])
def get_jobs():
    """Get all jobs with filters and pagination"""
    # Pagination
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    per_page = min(per_page, 50)  # Max 50 per page
    
    # Build query
    query = Job.query.filter(Job.is_active == True)
    
    # Search filter
    search = request.args.get('search', '').strip()
    if search:
        search_filter = or_(
            Job.title.ilike(f'%{search}%'),
            Job.description.ilike(f'%{search}%'),
            Job.skills_required.ilike(f'%{search}%')
        )
        query = query.filter(search_filter)
    
    # Location filter
    location = request.args.get('location', '').strip()
    if location:
        query = query.filter(Job.location.ilike(f'%{location}%'))
    
    # Remote filter
    is_remote = request.args.get('is_remote')
    if is_remote is not None:
        query = query.filter(Job.is_remote == (is_remote.lower() == 'true'))
    
    # Job type filter
    job_type = request.args.get('job_type', '').strip()
    if job_type:
        query = query.filter(Job.job_type == job_type)
    
    # Experience level filter
    experience = request.args.get('experience', '').strip()
    if experience:
        query = query.filter(Job.experience_level == experience)
    
    # Company filter
    company_id = request.args.get('company_id', type=int)
    if company_id:
        query = query.filter(Job.company_id == company_id)
    
    # Salary range filter
    min_salary = request.args.get('min_salary', type=int)
    if min_salary:
        query = query.filter(Job.salary_min >= min_salary)
    
    max_salary = request.args.get('max_salary', type=int)
    if max_salary:
        query = query.filter(Job.salary_max <= max_salary)
    
    # Sort
    sort_by = request.args.get('sort_by', 'created_at')
    sort_order = request.args.get('sort_order', 'desc')
    
    if hasattr(Job, sort_by):
        sort_column = getattr(Job, sort_by)
        if sort_order == 'desc':
            query = query.order_by(sort_column.desc())
        else:
            query = query.order_by(sort_column.asc())
    else:
        query = query.order_by(Job.created_at.desc())
    
    # Paginate
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'jobs': [job.to_dict() for job in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page,
        'per_page': per_page,
        'has_next': pagination.has_next,
        'has_prev': pagination.has_prev
    }), 200

@jobs_bp.route('/<int:job_id>', methods=['GET'])
def get_job(job_id):
    """Get single job details"""
    job = Job.query.get(job_id)
    
    if not job:
        return jsonify({'error': 'Job not found'}), 404
    
    return jsonify(job.to_dict()), 200

@jobs_bp.route('', methods=['POST'])
@admin_required
def create_job():
    """Create a new job (admin only)"""
    data = request.get_json()
    
    # Validation
    required_fields = ['title', 'description']
    for field in required_fields:
        if not data.get(field):
            return jsonify({'error': f'{field} is required'}), 400
    
    user_id = int(get_jwt_identity())
    
    job = Job(
        title=data['title'],
        description=data['description'],
        requirements=data.get('requirements'),
        responsibilities=data.get('responsibilities'),
        salary_min=data.get('salary_min'),
        salary_max=data.get('salary_max'),
        salary_currency=data.get('salary_currency', 'INR'),
        location=data.get('location'),
        is_remote=data.get('is_remote', False),
        job_type=data.get('job_type', 'full-time'),
        experience_level=data.get('experience_level'),
        skills_required=','.join(data['skills_required']) if isinstance(data.get('skills_required'), list) else data.get('skills_required'),
        company_id=data.get('company_id'),
        posted_by=user_id,
        is_active=data.get('is_active', True)
    )
    
    db.session.add(job)
    db.session.commit()
    
    return jsonify({
        'message': 'Job created successfully',
        'job': job.to_dict()
    }), 201

@jobs_bp.route('/<int:job_id>', methods=['PUT'])
@admin_required
def update_job(job_id):
    """Update a job (admin only)"""
    job = Job.query.get(job_id)
    
    if not job:
        return jsonify({'error': 'Job not found'}), 404
    
    data = request.get_json()
    
    # Update fields
    updatable_fields = [
        'title', 'description', 'requirements', 'responsibilities',
        'salary_min', 'salary_max', 'salary_currency', 'location',
        'is_remote', 'job_type', 'experience_level', 'company_id', 'is_active'
    ]
    
    for field in updatable_fields:
        if field in data:
            setattr(job, field, data[field])
    
    if 'skills_required' in data:
        job.skills_required = ','.join(data['skills_required']) if isinstance(data['skills_required'], list) else data['skills_required']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Job updated successfully',
        'job': job.to_dict()
    }), 200

@jobs_bp.route('/<int:job_id>', methods=['DELETE'])
@admin_required
def delete_job(job_id):
    """Delete a job (admin only)"""
    job = Job.query.get(job_id)
    
    if not job:
        return jsonify({'error': 'Job not found'}), 404
    
    db.session.delete(job)
    db.session.commit()
    
    return jsonify({'message': 'Job deleted successfully'}), 200

@jobs_bp.route('/featured', methods=['GET'])
def get_featured_jobs():
    """Get featured/recent jobs for homepage"""
    jobs = Job.query.filter(Job.is_active == True)\
        .order_by(Job.created_at.desc())\
        .limit(6)\
        .all()
    
    return jsonify({
        'jobs': [job.to_dict() for job in jobs]
    }), 200
