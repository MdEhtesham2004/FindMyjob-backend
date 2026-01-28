# Admin Routes
from flask import Blueprint, request, jsonify, Response
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, Job, Application, Company
from routes.auth import admin_required
from sqlalchemy import func
import csv
import io

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')

@admin_bp.route('/stats', methods=['GET'])
@admin_required
def get_dashboard_stats():
    """Get dashboard statistics"""
    # User stats
    total_users = User.query.filter_by(role='user').count()
    active_users = User.query.filter_by(role='user', is_active=True).count()
    
    # Job stats
    total_jobs = Job.query.count()
    active_jobs = Job.query.filter_by(is_active=True).count()
    
    # Application stats
    total_applications = Application.query.count()
    pending_applications = Application.query.filter_by(status='pending').count()
    accepted_applications = Application.query.filter_by(status='accepted').count()
    rejected_applications = Application.query.filter_by(status='rejected').count()
    
    # Company stats
    total_companies = Company.query.count()
    
    # Recent activity
    recent_applications = Application.query\
        .order_by(Application.applied_at.desc())\
        .limit(5)\
        .all()
    
    recent_jobs = Job.query\
        .order_by(Job.created_at.desc())\
        .limit(5)\
        .all()
    
    return jsonify({
        'users': {
            'total': total_users,
            'active': active_users
        },
        'jobs': {
            'total': total_jobs,
            'active': active_jobs
        },
        'applications': {
            'total': total_applications,
            'pending': pending_applications,
            'accepted': accepted_applications,
            'rejected': rejected_applications
        },
        'companies': {
            'total': total_companies
        },
        'employers': {
            'total': User.query.filter_by(role='employer').count(),
            'pending': Company.query.filter_by(is_approved=False).count()
        },
        'recent_applications': [app.to_dict() for app in recent_applications],
        'recent_jobs': [job.to_dict() for job in recent_jobs]
    }), 200


# Company management routes for admin
@admin_bp.route('/companies', methods=['GET'])
@admin_required
def get_all_companies():
    """Get all companies with approval status"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    query = Company.query.order_by(Company.created_at.desc())
    
    # Filter by approval status
    is_approved = request.args.get('is_approved')
    if is_approved is not None:
        query = query.filter_by(is_approved=is_approved.lower() == 'true')
    
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'companies': [c.to_dict() for c in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    }), 200


@admin_bp.route('/companies/<int:company_id>', methods=['GET'])
@admin_required
def get_company(company_id):
    """Get single company details"""
    company = Company.query.get(company_id)
    if not company:
        return jsonify({'error': 'Company not found'}), 404
    return jsonify(company.to_dict()), 200


@admin_bp.route('/companies/<int:company_id>/approve', methods=['POST'])
@admin_required
def approve_company(company_id):
    """Approve a company for job posting"""
    company = Company.query.get(company_id)
    if not company:
        return jsonify({'error': 'Company not found'}), 404
    
    company.is_approved = True
    db.session.commit()
    
    return jsonify({
        'message': f'Company "{company.name}" has been approved',
        'company': company.to_dict()
    }), 200


@admin_bp.route('/companies/<int:company_id>/reject', methods=['POST'])
@admin_required
def reject_company(company_id):
    """Reject and delete a company registration"""
    company = Company.query.get(company_id)
    if not company:
        return jsonify({'error': 'Company not found'}), 404
    
    # Delete associated employer user
    User.query.filter_by(company_id=company_id).delete()
    db.session.delete(company)
    db.session.commit()
    
    return jsonify({'message': 'Company registration rejected'}), 200


@admin_bp.route('/users', methods=['GET'])
@admin_required
def get_all_users():
    """Get all users (admin only)"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    query = User.query.order_by(User.created_at.desc())
    
    # Role filter
    role = request.args.get('role')
    if role:
        query = query.filter_by(role=role)
    
    # Active filter
    is_active = request.args.get('is_active')
    if is_active is not None:
        query = query.filter_by(is_active=is_active.lower() == 'true')
    
    # Search
    search = request.args.get('search', '').strip()
    if search:
        query = query.filter(
            db.or_(
                User.email.ilike(f'%{search}%'),
                User.full_name.ilike(f'%{search}%')
            )
        )
    
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'users': [user.to_dict() for user in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    }), 200

@admin_bp.route('/users/<int:user_id>', methods=['GET'])
@admin_required
def get_user(user_id):
    """Get single user (admin only)"""
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify(user.to_dict()), 200

@admin_bp.route('/users/<int:user_id>', methods=['PUT'])
@admin_required
def update_user(user_id):
    """Update a user (admin only)"""
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    data = request.get_json()
    
    # Prevent admin from removing their own admin role
    current_user_id = int(get_jwt_identity())
    if user_id == current_user_id and data.get('role') == 'user':
        return jsonify({'error': 'Cannot remove your own admin role'}), 400
    
    updatable_fields = ['full_name', 'phone', 'role', 'is_active', 'bio', 'location', 'company_id']
    
    for field in updatable_fields:
        if field in data:
            setattr(user, field, data[field])
    
    db.session.commit()
    
    return jsonify({
        'message': 'User updated successfully',
        'user': user.to_dict()
    }), 200

@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@admin_required
def delete_user(user_id):
    """Delete a user (admin only)"""
    current_user_id = int(get_jwt_identity())
    
    if user_id == current_user_id:
        return jsonify({'error': 'Cannot delete your own account'}), 400
    
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    db.session.delete(user)
    db.session.commit()
    
    return jsonify({'message': 'User deleted successfully'}), 200

@admin_bp.route('/export/applications', methods=['GET'])
@admin_required
def export_applications_csv():
    """Export applications to CSV"""
    applications = Application.query.all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Header
    writer.writerow([
        'ID', 'Applicant Name', 'Applicant Email', 
        'Job Title', 'Company', 'Status', 'Applied At'
    ])
    
    # Data
    for app in applications:
        writer.writerow([
            app.id,
            app.applicant.full_name if app.applicant else '',
            app.applicant.email if app.applicant else '',
            app.job.title if app.job else '',
            app.job.company.name if app.job and app.job.company else '',
            app.status,
            app.applied_at.strftime('%Y-%m-%d %H:%M:%S') if app.applied_at else ''
        ])
    
    output.seek(0)
    
    return Response(
        output.getvalue(),
        mimetype='text/csv',
        headers={'Content-Disposition': 'attachment; filename=applications.csv'}
    )

@admin_bp.route('/export/users', methods=['GET'])
@admin_required
def export_users_csv():
    """Export users to CSV"""
    users = User.query.filter_by(role='user').all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Header
    writer.writerow([
        'ID', 'Name', 'Email', 'Phone', 'Location', 
        'Skills', 'Active', 'Created At'
    ])
    
    # Data
    for user in users:
        writer.writerow([
            user.id,
            user.full_name,
            user.email,
            user.phone or '',
            user.location or '',
            user.skills or '',
            'Yes' if user.is_active else 'No',
            user.created_at.strftime('%Y-%m-%d %H:%M:%S') if user.created_at else ''
        ])
    
    output.seek(0)
    
    return Response(
        output.getvalue(),
        mimetype='text/csv',
        headers={'Content-Disposition': 'attachment; filename=users.csv'}
    )
