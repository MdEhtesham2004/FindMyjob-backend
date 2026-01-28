# Flask Job Portal Backend
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import config
from models import db, User, Company, Job
import os

from flask_mail import Mail

def create_app(config_name='development'):
    """Application factory pattern"""
    app = Flask(__name__)
    app.config.from_object(config[config_name])
    
    # Email Configuration
    app.config['MAIL_SERVER'] = 'smtp.gmail.com'
    app.config['MAIL_PORT'] = 587
    app.config['MAIL_USE_TLS'] = True
    app.config['MAIL_USERNAME'] = 'ehteshammohammed612@gmail.com'
    app.config['MAIL_PASSWORD'] = 'dfgo mxnd mikn vyfa'
    
    # Initialize extensions
    db.init_app(app)
    jwt = JWTManager(app)
    mail = Mail(app)
    
    # Enable CORS for all routes
    CORS(app, resources={
        r"/api/*": {
            "origins": ["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3000", "http://127.0.0.1:3001"],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
            "supports_credentials": True
        }
    })
    
    # Ensure upload folder exists
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    
    # Register blueprints
    from routes import auth_bp, jobs_bp, applications_bp, saved_jobs_bp, companies_bp, admin_bp, upload_bp, employer_bp, resume_matcher_bp
    from routes.external_jobs import external_jobs_bp
    
    app.register_blueprint(auth_bp)
    app.register_blueprint(jobs_bp)
    app.register_blueprint(applications_bp)
    app.register_blueprint(saved_jobs_bp)
    app.register_blueprint(companies_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(upload_bp)
    app.register_blueprint(external_jobs_bp)
    app.register_blueprint(employer_bp)
    app.register_blueprint(resume_matcher_bp)
    
    # File upload serving
    @app.route('/uploads/<path:filename>')
    def serve_upload(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)
    
    # Health check endpoint
    @app.route('/api/health')
    def health_check():
        return jsonify({'status': 'healthy', 'message': 'Job Portal API is running'}), 200
    
    # JWT error handlers
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        print(f"DEBUG JWT: Token EXPIRED - header={jwt_header}, payload={jwt_payload}")
        return jsonify({'error': 'Token has expired'}), 401
    
    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        print(f"DEBUG JWT: INVALID token - error={error}")
        return jsonify({'error': 'Invalid token', 'detail': str(error)}), 401
    
    @jwt.unauthorized_loader
    def missing_token_callback(error):
        print(f"DEBUG JWT: MISSING token - error={error}")
        return jsonify({'error': 'Authorization token is required'}), 401
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Resource not found'}), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        return jsonify({'error': 'Internal server error'}), 500
    
    return app

def seed_database(app):
    """Seed the database with initial data"""
    with app.app_context():
        # Create tables
        db.create_all()
        
        # Check if admin exists
        admin = User.query.filter_by(email='admin').first()
        if not admin:
            print("Creating default admin user...")
            admin = User(
                email='admin',
                full_name='Administrator',
                role='admin',
                is_active=True
            )
            admin.set_password('admin')
            db.session.add(admin)
            
            # Create sample companies
            companies = [
                Company(
                    name='TechCorp India',
                    description='Leading technology company specializing in enterprise software solutions.',
                    location='Bangalore, India',
                    industry='Technology',
                    size='201-500',
                    website='https://techcorp.example.com'
                ),
                Company(
                    name='InfoSys Solutions',
                    description='Global IT services and consulting company.',
                    location='Hyderabad, India',
                    industry='IT Services',
                    size='500+',
                    website='https://infosys-solutions.example.com'
                ),
                Company(
                    name='StartUp Hub',
                    description='Innovative startup working on AI and ML solutions.',
                    location='Mumbai, India',
                    industry='AI/ML',
                    size='1-50',
                    website='https://startuphub.example.com'
                )
            ]
            
            for company in companies:
                db.session.add(company)
            
            db.session.commit()
            
            # Create sample jobs
            jobs = [
                Job(
                    title='Senior Python Developer',
                    description='We are looking for an experienced Python developer to join our backend team. You will be working on building scalable APIs and microservices.',
                    requirements='5+ years of Python experience, FastAPI/Flask knowledge, PostgreSQL, Docker, AWS',
                    responsibilities='Design and implement RESTful APIs, Code reviews, Mentor junior developers',
                    salary_min=1500000,
                    salary_max=2500000,
                    location='Bangalore, India',
                    is_remote=True,
                    job_type='full-time',
                    experience_level='senior',
                    skills_required='Python,FastAPI,Flask,PostgreSQL,Docker,AWS,REST APIs',
                    company_id=1,
                    posted_by=1
                ),
                Job(
                    title='React Frontend Developer',
                    description='Join our frontend team to build beautiful and performant user interfaces using React and modern JavaScript.',
                    requirements='3+ years of React experience, TypeScript, CSS/SCSS, Redux or similar state management',
                    responsibilities='Build reusable components, Implement responsive designs, Collaborate with UX team',
                    salary_min=1000000,
                    salary_max=1800000,
                    location='Hyderabad, India',
                    is_remote=False,
                    job_type='full-time',
                    experience_level='mid',
                    skills_required='React,TypeScript,JavaScript,CSS,Redux,REST APIs',
                    company_id=2,
                    posted_by=1
                ),
                Job(
                    title='Full Stack Developer',
                    description='We need a versatile full-stack developer who can work on both frontend and backend technologies.',
                    requirements='3+ years full-stack experience, Node.js/Python, React/Vue, SQL databases',
                    responsibilities='End-to-end feature development, Database design, API integration',
                    salary_min=1200000,
                    salary_max=2000000,
                    location='Remote',
                    is_remote=True,
                    job_type='full-time',
                    experience_level='mid',
                    skills_required='Node.js,Python,React,PostgreSQL,MongoDB,Docker',
                    company_id=3,
                    posted_by=1
                ),
                Job(
                    title='DevOps Engineer',
                    description='Looking for a DevOps engineer to manage our cloud infrastructure and CI/CD pipelines.',
                    requirements='Experience with AWS/GCP/Azure, Docker, Kubernetes, Terraform, Jenkins/GitLab CI',
                    responsibilities='Manage cloud infrastructure, Setup CI/CD pipelines, Monitor system health',
                    salary_min=1400000,
                    salary_max=2200000,
                    location='Pune, India',
                    is_remote=True,
                    job_type='full-time',
                    experience_level='senior',
                    skills_required='AWS,Docker,Kubernetes,Terraform,GitLab CI,Linux',
                    company_id=1,
                    posted_by=1
                ),
                Job(
                    title='Data Analyst Intern',
                    description='Great opportunity for fresh graduates to learn data analytics in a fast-paced startup environment.',
                    requirements='Basic Python/SQL knowledge, Statistics background, Eagerness to learn',
                    responsibilities='Analyze data, Create visualizations, Support data team',
                    salary_min=300000,
                    salary_max=500000,
                    location='Mumbai, India',
                    is_remote=False,
                    job_type='internship',
                    experience_level='entry',
                    skills_required='Python,SQL,Excel,Statistics,Data Visualization',
                    company_id=3,
                    posted_by=1
                ),
                Job(
                    title='UI/UX Designer',
                    description='Join our design team to create intuitive and beautiful user experiences for our products.',
                    requirements='3+ years of UI/UX design experience, Figma/Sketch, User research skills',
                    responsibilities='Design user interfaces, Conduct user research, Create prototypes',
                    salary_min=900000,
                    salary_max=1600000,
                    location='Bangalore, India',
                    is_remote=True,
                    job_type='full-time',
                    experience_level='mid',
                    skills_required='Figma,Sketch,Adobe XD,User Research,Prototyping,Design Systems',
                    company_id=2,
                    posted_by=1
                )
            ]
            
            for job in jobs:
                db.session.add(job)
            
            db.session.commit()
            print(f"Database seeded with default admin (admin/admin), {len(companies)} companies, and {len(jobs)} jobs")
        else:
            print("Admin user already exists, skipping seed")

if __name__ == '__main__':
    app = create_app()
    seed_database(app)
    
    print("\n" + "="*50)
    print("🚀 Job Portal API Server")
    print("="*50)
    print("📍 API URL: http://localhost:5000")
    print("📖 Health Check: http://localhost:5000/api/health")
    print("🔐 Default Admin: admin / admin")
    print("="*50 + "\n")
    
    app.run(host='0.0.0.0', port=5000, debug=True)
