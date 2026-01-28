# Saved Jobs Routes
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, SavedJob, Job

saved_jobs_bp = Blueprint('saved_jobs', __name__, url_prefix='/api/saved-jobs')

@saved_jobs_bp.route('', methods=['POST'])
@jwt_required()
def save_job():
    """Save a job to favorites"""
    user_id = int(get_jwt_identity())
    data = request.get_json()
    
    if not data.get('job_id'):
        return jsonify({'error': 'job_id is required'}), 400
    
    job = Job.query.get(data['job_id'])
    if not job:
        return jsonify({'error': 'Job not found'}), 404
    
    # Check if already saved
    existing = SavedJob.query.filter_by(
        user_id=user_id,
        job_id=data['job_id']
    ).first()
    
    if existing:
        return jsonify({'error': 'Job already saved'}), 409
    
    saved_job = SavedJob(
        user_id=user_id,
        job_id=data['job_id']
    )
    
    db.session.add(saved_job)
    db.session.commit()
    
    return jsonify({
        'message': 'Job saved successfully',
        'saved_job': saved_job.to_dict()
    }), 201

@saved_jobs_bp.route('', methods=['GET'])
@jwt_required()
def get_saved_jobs():
    """Get all saved jobs for current user"""
    user_id = int(get_jwt_identity())
    
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    query = SavedJob.query.filter_by(user_id=user_id)\
        .order_by(SavedJob.saved_at.desc())
    
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'saved_jobs': [sj.to_dict() for sj in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    }), 200

@saved_jobs_bp.route('/<int:saved_job_id>', methods=['DELETE'])
@jwt_required()
def unsave_job(saved_job_id):
    """Remove a saved job"""
    user_id = int(get_jwt_identity())
    
    saved_job = SavedJob.query.get(saved_job_id)
    
    if not saved_job:
        return jsonify({'error': 'Saved job not found'}), 404
    
    if saved_job.user_id != user_id:
        return jsonify({'error': 'Access denied'}), 403
    
    db.session.delete(saved_job)
    db.session.commit()
    
    return jsonify({'message': 'Job removed from saved'}), 200

@saved_jobs_bp.route('/job/<int:job_id>', methods=['DELETE'])
@jwt_required()
def unsave_job_by_job_id(job_id):
    """Remove a saved job by job_id"""
    user_id = int(get_jwt_identity())
    
    saved_job = SavedJob.query.filter_by(
        user_id=user_id,
        job_id=job_id
    ).first()
    
    if not saved_job:
        return jsonify({'error': 'Job not saved'}), 404
    
    db.session.delete(saved_job)
    db.session.commit()
    
    return jsonify({'message': 'Job removed from saved'}), 200

@saved_jobs_bp.route('/check/<int:job_id>', methods=['GET'])
@jwt_required()
def check_if_saved(job_id):
    """Check if a job is saved by current user"""
    user_id = int(get_jwt_identity())
    
    saved_job = SavedJob.query.filter_by(
        user_id=user_id,
        job_id=job_id
    ).first()
    
    return jsonify({
        'is_saved': saved_job is not None,
        'saved_job_id': saved_job.id if saved_job else None
    }), 200
