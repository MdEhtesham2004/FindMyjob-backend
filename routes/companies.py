# Companies Routes
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Company
from routes.auth import admin_required

companies_bp = Blueprint('companies', __name__, url_prefix='/api/companies')

@companies_bp.route('', methods=['GET'])
def get_companies():
    """Get all companies"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    query = Company.query.order_by(Company.name)
    
    # Search filter
    search = request.args.get('search', '').strip()
    if search:
        query = query.filter(Company.name.ilike(f'%{search}%'))
    
    # Industry filter
    industry = request.args.get('industry', '').strip()
    if industry:
        query = query.filter(Company.industry == industry)
    
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'companies': [company.to_dict() for company in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    }), 200

@companies_bp.route('/<int:company_id>', methods=['GET'])
def get_company(company_id):
    """Get single company details"""
    company = Company.query.get(company_id)
    
    if not company:
        return jsonify({'error': 'Company not found'}), 404
    
    # Include company jobs
    jobs = [job.to_dict(include_company=False) for job in company.jobs.filter_by(is_active=True).all()]
    
    data = company.to_dict()
    data['jobs'] = jobs
    data['job_count'] = len(jobs)
    
    return jsonify(data), 200

@companies_bp.route('', methods=['POST'])
@admin_required
def create_company():
    """Create a new company (admin only)"""
    data = request.get_json()
    
    if not data.get('name'):
        return jsonify({'error': 'Company name is required'}), 400
    
    company = Company(
        name=data['name'],
        description=data.get('description'),
        logo_url=data.get('logo_url'),
        website=data.get('website'),
        location=data.get('location'),
        industry=data.get('industry'),
        size=data.get('size')
    )
    
    db.session.add(company)
    db.session.commit()
    
    return jsonify({
        'message': 'Company created successfully',
        'company': company.to_dict()
    }), 201

@companies_bp.route('/<int:company_id>', methods=['PUT'])
@admin_required
def update_company(company_id):
    """Update a company (admin only)"""
    company = Company.query.get(company_id)
    
    if not company:
        return jsonify({'error': 'Company not found'}), 404
    
    data = request.get_json()
    
    updatable_fields = ['name', 'description', 'logo_url', 'website', 'location', 'industry', 'size']
    
    for field in updatable_fields:
        if field in data:
            setattr(company, field, data[field])
    
    db.session.commit()
    
    return jsonify({
        'message': 'Company updated successfully',
        'company': company.to_dict()
    }), 200

@companies_bp.route('/<int:company_id>', methods=['DELETE'])
@admin_required
def delete_company(company_id):
    """Delete a company (admin only)"""
    company = Company.query.get(company_id)
    
    if not company:
        return jsonify({'error': 'Company not found'}), 404
    
    db.session.delete(company)
    db.session.commit()
    
    return jsonify({'message': 'Company deleted successfully'}), 200
