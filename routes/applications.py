# Applications Routes
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Application, Job, User
from routes.auth import admin_required

applications_bp = Blueprint('applications', __name__, url_prefix='/api/applications')

@applications_bp.route('', methods=['POST'])
@jwt_required()
def apply_to_job():
    """Apply to a job"""
    user_id = int(get_jwt_identity())
    data = request.get_json()
    
    if not data.get('job_id'):
        return jsonify({'error': 'job_id is required'}), 400
    
    job = Job.query.get(data['job_id'])
    if not job:
        return jsonify({'error': 'Job not found'}), 404
    
    if not job.is_active:
        return jsonify({'error': 'This job is no longer accepting applications'}), 400
    
    # Check if already applied
    existing = Application.query.filter_by(
        user_id=user_id,
        job_id=data['job_id']
    ).first()
    
    if existing:
        return jsonify({'error': 'You have already applied to this job'}), 409
    
    application = Application(
        user_id=user_id,
        job_id=data['job_id'],
        cover_letter=data.get('cover_letter'),
        resume_url=data.get('resume_url'),
        status='pending'
    )
    
    db.session.add(application)
    db.session.commit()
    
    # Send emails
    from utils.email_service import send_application_received_email, send_new_application_email
    send_application_received_email(application)
    
    # Notify employer if they are the owner
    employer = User.query.filter_by(id=job.posted_by).first()
    if employer:
        send_new_application_email(employer, application)
    
    return jsonify({
        'message': 'Application submitted successfully',
        'application': application.to_dict()
    }), 201

@applications_bp.route('', methods=['GET'])
@jwt_required()
def get_my_applications():
    """Get current user's applications"""
    user_id = int(get_jwt_identity())
    
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    query = Application.query.filter_by(user_id=user_id)\
        .order_by(Application.applied_at.desc())
    
    # Status filter
    status = request.args.get('status')
    if status:
        query = query.filter_by(status=status)
    
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'applications': [app.to_dict() for app in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    }), 200

@applications_bp.route('/<int:application_id>', methods=['GET'])
@jwt_required()
def get_application(application_id):
    """Get single application details"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    
    application = Application.query.get(application_id)
    
    if not application:
        return jsonify({'error': 'Application not found'}), 404
    
    # Allow access to own applications or admin
    if application.user_id != user_id and user.role != 'admin':
        return jsonify({'error': 'Access denied'}), 403
    
    return jsonify(application.to_dict()), 200

@applications_bp.route('/<int:application_id>/withdraw', methods=['POST'])
@jwt_required()
def withdraw_application(application_id):
    """Withdraw an application"""
    user_id = int(get_jwt_identity())
    
    application = Application.query.get(application_id)
    
    if not application:
        return jsonify({'error': 'Application not found'}), 404
    
    if application.user_id != user_id:
        return jsonify({'error': 'Access denied'}), 403
    
    if application.status not in ['pending', 'reviewed']:
        return jsonify({'error': 'Cannot withdraw application at this stage'}), 400
    
    db.session.delete(application)
    db.session.commit()
    
    return jsonify({'message': 'Application withdrawn successfully'}), 200

# Admin routes
@applications_bp.route('/admin', methods=['GET'])
@admin_required
def get_all_applications():
    """Get all applications (admin only)"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    query = Application.query.order_by(Application.applied_at.desc())
    
    # Filters
    status = request.args.get('status')
    if status:
        query = query.filter_by(status=status)
    
    job_id = request.args.get('job_id', type=int)
    if job_id:
        query = query.filter_by(job_id=job_id)
    
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'applications': [app.to_dict() for app in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    }), 200

@applications_bp.route('/<int:application_id>/status', methods=['PUT'])
@admin_required
def update_application_status(application_id):
    """Update application status (admin only)"""
    application = Application.query.get(application_id)
    
    if not application:
        return jsonify({'error': 'Application not found'}), 404
    
    data = request.get_json()
    
    valid_statuses = ['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected']
    if data.get('status') not in valid_statuses:
        return jsonify({'error': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'}), 400
    
    application.status = data['status']
    if 'notes' in data:
        application.notes = data['notes']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Application status updated',
        'application': application.to_dict()
    }), 200
