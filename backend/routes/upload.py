# File Upload Routes
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from models import db, User
import os
import uuid

upload_bp = Blueprint('upload', __name__, url_prefix='/api/upload')

def allowed_file(filename):
    """Check if file extension is allowed"""
    allowed = current_app.config['ALLOWED_EXTENSIONS']
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed

@upload_bp.route('/resume', methods=['POST'])
@jwt_required()
def upload_resume():
    """Upload user resume"""
    user_id = int(get_jwt_identity())
    
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if not allowed_file(file.filename):
        return jsonify({'error': 'File type not allowed. Use PDF, DOC, or DOCX'}), 400
    
    # Generate unique filename
    ext = file.filename.rsplit('.', 1)[1].lower()
    filename = f"resume_{user_id}_{uuid.uuid4().hex[:8]}.{ext}"
    filename = secure_filename(filename)
    
    # Save file
    upload_folder = current_app.config['UPLOAD_FOLDER']
    filepath = os.path.join(upload_folder, filename)
    file.save(filepath)
    
    # Update user resume URL
    user = User.query.get(user_id)
    if user:
        # Delete old resume if exists
        if user.resume_url:
            old_file = os.path.join(upload_folder, os.path.basename(user.resume_url))
            if os.path.exists(old_file):
                os.remove(old_file)
        
        user.resume_url = f"/uploads/{filename}"
        db.session.commit()
    
    return jsonify({
        'message': 'Resume uploaded successfully',
        'url': f"/uploads/{filename}"
    }), 200

@upload_bp.route('/resume', methods=['DELETE'])
@jwt_required()
def delete_resume():
    """Delete user resume"""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    
    if not user or not user.resume_url:
        return jsonify({'error': 'No resume to delete'}), 404
    
    # Delete file
    upload_folder = current_app.config['UPLOAD_FOLDER']
    filepath = os.path.join(upload_folder, os.path.basename(user.resume_url))
    
    if os.path.exists(filepath):
        os.remove(filepath)
    
    user.resume_url = None
    db.session.commit()
    
    return jsonify({'message': 'Resume deleted successfully'}), 200
