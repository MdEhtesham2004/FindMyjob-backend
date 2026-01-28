# Resume Matcher Routes
# Uses LLM (OpenRouter/Grok) to extract skills from resume and match with external jobs

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import requests
import os
import io
import re
import logging
from werkzeug.utils import secure_filename

# PDF and DOCX parsing
try:
    from PyPDF2 import PdfReader
except ImportError:
    PdfReader = None

try:
    from docx import Document
except ImportError:
    Document = None

logger = logging.getLogger(__name__)

resume_matcher_bp = Blueprint('resume_matcher', __name__, url_prefix='/api/resume-match')

# OpenRouter API configuration
OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions"
OPENROUTER_API_KEY = os.environ.get('OPENROUTER_API_KEY', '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')

# External job APIs (same as external_jobs.py)
REMOTEOK_API = 'https://remoteok.com/api'
ARBEITNOW_API = 'https://www.arbeitnow.com/api/job-board-api'
REMOTIVE_API = 'https://remotive.com/api/remote-jobs'

ALLOWED_EXTENSIONS = {'pdf', 'docx', 'doc', 'txt'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def extract_text_from_pdf(file_content):
    """Extract text from PDF file"""
    if PdfReader is None:
        return None
    try:
        pdf = PdfReader(io.BytesIO(file_content))
        text = ""
        for page in pdf.pages:
            text += page.extract_text() or ""
        return text.strip()
    except Exception as e:
        logger.error(f"Error extracting PDF text: {e}")
        return None


def extract_text_from_docx(file_content):
    """Extract text from DOCX file"""
    if Document is None:
        return None
    try:
        doc = Document(io.BytesIO(file_content))
        text = "\n".join([para.text for para in doc.paragraphs])
        return text.strip()
    except Exception as e:
        logger.error(f"Error extracting DOCX text: {e}")
        return None


def extract_text_from_file(file):
    """Extract text from uploaded file based on extension"""
    filename = secure_filename(file.filename)
    extension = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
    
    file_content = file.read()
    
    if extension == 'pdf':
        return extract_text_from_pdf(file_content)
    elif extension in ['docx', 'doc']:
        return extract_text_from_docx(file_content)
    elif extension == 'txt':
        return file_content.decode('utf-8', errors='ignore')
    else:
        return None


def extract_skills_with_llm(resume_text):
    """Use OpenRouter LLM to extract skills and job preferences from resume"""
    try:
        prompt = f"""Analyze this resume and extract the following information in JSON format:
1. "skills": Array of technical and soft skills mentioned
2. "experience_years": Estimated years of experience (number)
3. "job_titles": Array of job titles the person has held or would be suitable for
4. "industries": Array of industries they have experience in
5. "preferred_job_types": Array like ["remote", "full-time", "contract"] based on resume hints

Resume Text:
{resume_text[:4000]}

Respond ONLY with valid JSON, no other text."""

        headers = {
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "Job Portal Resume Matcher"
        }
        
        payload = {
            "model": "x-ai/grok-3-mini-beta",
            "messages": [
                {"role": "system", "content": "You are a resume analyzer. Extract skills and job information from resumes. Always respond with valid JSON only."},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.3,
            "max_tokens": 1000
        }
        
        response = requests.post(OPENROUTER_API_URL, json=payload, headers=headers, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            content = result.get('choices', [{}])[0].get('message', {}).get('content', '{}')
            
            # Clean up the response - remove markdown code blocks if present
            content = content.strip()
            if content.startswith('```json'):
                content = content[7:]
            if content.startswith('```'):
                content = content[3:]
            if content.endswith('```'):
                content = content[:-3]
            
            import json
            try:
                return json.loads(content.strip())
            except json.JSONDecodeError:
                logger.error(f"Failed to parse LLM response as JSON: {content[:200]}")
                return None
        else:
            logger.error(f"OpenRouter API error: {response.status_code} - {response.text}")
            return None
            
    except Exception as e:
        logger.error(f"Error calling LLM: {e}")
        return None


def fetch_and_match_jobs(skills, job_titles):
    """Fetch jobs from external APIs and match with extracted skills"""
    all_jobs = []
    search_terms = skills[:5] + job_titles[:3]  # Combine top skills and job titles
    
    # Fetch from RemoteOK
    try:
        response = requests.get(REMOTEOK_API, headers={'User-Agent': 'JobPortal/1.0'}, timeout=10)
        if response.status_code == 200:
            data = response.json()
            for item in data[1:20]:  # First 20 jobs
                if isinstance(item, dict):
                    all_jobs.append({
                        'id': f"remoteok-{item.get('id', '')}",
                        'title': item.get('position', 'Unknown'),
                        'company': item.get('company', 'Unknown'),
                        'location': item.get('location', 'Remote'),
                        'description': item.get('description', '')[:500],
                        'tags': item.get('tags', []),
                        'source': 'RemoteOK',
                        'url': item.get('url', ''),
                        'salary': item.get('salary', 'Not disclosed')
                    })
    except Exception as e:
        logger.error(f"Error fetching RemoteOK: {e}")
    
    # Fetch from Arbeitnow
    try:
        response = requests.get(ARBEITNOW_API, timeout=10)
        if response.status_code == 200:
            data = response.json()
            for item in data.get('data', [])[:20]:
                all_jobs.append({
                    'id': f"arbeitnow-{item.get('slug', '')}",
                    'title': item.get('title', 'Unknown'),
                    'company': item.get('company_name', 'Unknown'),
                    'location': item.get('location', 'Remote'),
                    'description': item.get('description', '')[:500],
                    'tags': item.get('tags', []),
                    'source': 'Arbeitnow',
                    'url': item.get('url', ''),
                    'salary': 'Not disclosed'
                })
    except Exception as e:
        logger.error(f"Error fetching Arbeitnow: {e}")
    
    # Fetch from Remotive
    try:
        response = requests.get(REMOTIVE_API, timeout=10)
        if response.status_code == 200:
            data = response.json()
            for item in data.get('jobs', [])[:20]:
                all_jobs.append({
                    'id': f"remotive-{item.get('id', '')}",
                    'title': item.get('title', 'Unknown'),
                    'company': item.get('company_name', 'Unknown'),
                    'location': item.get('candidate_required_location', 'Remote'),
                    'description': item.get('description', '')[:500],
                    'tags': item.get('tags', []),
                    'source': 'Remotive',
                    'url': item.get('url', ''),
                    'salary': item.get('salary', 'Not disclosed') or 'Not disclosed'
                })
    except Exception as e:
        logger.error(f"Error fetching Remotive: {e}")
    
    # Calculate match score for each job
    matched_jobs = []
    for job in all_jobs:
        score = calculate_match_score(job, skills, job_titles)
        if score > 0:
            job['match_score'] = score
            matched_jobs.append(job)
    
    # Sort by match score
    matched_jobs.sort(key=lambda x: x['match_score'], reverse=True)
    
    return matched_jobs[:30]  # Return top 30 matches


def calculate_match_score(job, skills, job_titles):
    """Calculate match score between job and resume skills"""
    score = 0
    
    # Create searchable text from job
    job_text = f"{job['title']} {job['description']} {' '.join(job.get('tags', []))}".lower()
    
    # Check skill matches
    for skill in skills:
        if skill.lower() in job_text:
            score += 10
    
    # Check job title matches
    for title in job_titles:
        title_words = title.lower().split()
        for word in title_words:
            if len(word) > 3 and word in job_text:
                score += 15
    
    # Normalize to percentage (max 100)
    max_possible = len(skills) * 10 + len(job_titles) * 15
    if max_possible > 0:
        score = min(100, int((score / max_possible) * 100))
    
    return score


@resume_matcher_bp.route('/analyze', methods=['POST'])
def analyze_resume():
    """Upload and analyze resume, extract skills using LLM"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if not allowed_file(file.filename):
        return jsonify({'error': 'File type not allowed. Use PDF, DOCX, or TXT'}), 400
    
    # Extract text from file
    resume_text = extract_text_from_file(file)
    
    if not resume_text:
        return jsonify({'error': 'Could not extract text from file. Please try a different format.'}), 400
    
    # Use LLM to extract skills
    extracted_data = extract_skills_with_llm(resume_text)
    
    if not extracted_data:
        # Fallback to simple extraction
        extracted_data = {
            'skills': extract_skills_simple(resume_text),
            'job_titles': [],
            'experience_years': 0,
            'industries': [],
            'preferred_job_types': ['remote', 'full-time']
        }
    
    return jsonify({
        'success': True,
        'resume_text_preview': resume_text[:500] + '...' if len(resume_text) > 500 else resume_text,
        'extracted_data': extracted_data
    }), 200


def extract_skills_simple(text):
    """Simple fallback skill extraction using keyword matching"""
    common_skills = [
        'python', 'javascript', 'react', 'node.js', 'java', 'sql', 'aws', 'docker',
        'kubernetes', 'html', 'css', 'typescript', 'git', 'linux', 'mongodb',
        'postgresql', 'mysql', 'redis', 'graphql', 'rest api', 'machine learning',
        'data analysis', 'excel', 'power bi', 'tableau', 'figma', 'photoshop',
        'project management', 'agile', 'scrum', 'communication', 'leadership'
    ]
    
    text_lower = text.lower()
    found_skills = []
    
    for skill in common_skills:
        if skill in text_lower:
            found_skills.append(skill.title())
    
    return found_skills


@resume_matcher_bp.route('/match-jobs', methods=['POST'])
def match_jobs():
    """Find matching jobs based on extracted skills"""
    data = request.get_json()
    
    skills = data.get('skills', [])
    job_titles = data.get('job_titles', [])
    
    if not skills and not job_titles:
        return jsonify({'error': 'No skills or job titles provided'}), 400
    
    # Fetch and match jobs
    matched_jobs = fetch_and_match_jobs(skills, job_titles)
    
    # Generate Smart Links for Hyderabad/Local jobs
    # Use top 2 skills for better search results
    search_query = " ".join(skills[:2]) if skills else "software"
    location = "Hyderabad"
    
    smart_links = [
        {
            "name": "Naukri",
            "url": f"https://www.naukri.com/{search_query.replace(' ', '-')}-jobs-in-{location.lower()}",
            "icon": "Search"
        },
        {
            "name": "LinkedIn",
            "url": f"https://www.linkedin.com/jobs/search/?keywords={search_query}&location={location}",
            "icon": "Linkedin"
        },
        {
            "name": "Indeed",
            "url": f"https://in.indeed.com/jobs?q={search_query}&l={location}",
            "icon": "Briefcase" 
        },
        {
            "name": "Google Jobs",
            "url": f"https://www.google.com/search?ibp=htl;jobs&q={search_query}+jobs+in+{location}",
            "icon": "Globe"
        }
    ]
    
    return jsonify({
        'success': True,
        'total_matches': len(matched_jobs),
        'jobs': matched_jobs,
        'smart_links': smart_links
    }), 200
    
from models import User

@resume_matcher_bp.route('/generate-cover-letter', methods=['POST'])
@jwt_required()
def generate_cover_letter():
    """Generate a cover letter based on resume (file or stored) and job description"""
    user_id = int(get_jwt_identity())
    
    # Handle multipart/form-data for file upload
    job_title = request.form.get('job_title')
    company_name = request.form.get('company_name')
    job_description = request.form.get('job_description', '')
    
    if not job_title or not company_name:
        # Fallback to JSON for backward compatibility if needed, but primary use is now form-data
        data = request.get_json(silent=True)
        if data:
            job_title = data.get('job_title')
            company_name = data.get('company_name')
            job_description = data.get('job_description', '')
            resume_skills = data.get('skills', [])
    
    if not job_title or not company_name:
        return jsonify({'error': 'Job title and company name are required'}), 400
    
    resume_text_context = ""
    
    # Check if a file was uploaded
    if 'resume' in request.files and request.files['resume'].filename != '':
        file = request.files['resume']
        if allowed_file(file.filename):
            extracted_text = extract_text_from_file(file)
            if extracted_text:
                resume_text_context = f"Candidate Resume Content:\n{extracted_text[:3000]}"
            else:
                logger.warning("Failed to extract text from uploaded resume for cover letter")
    
    # If no file or empty text, fallback to user profile skills
    if not resume_text_context:
        user = User.query.get(user_id)
        if user and user.skills:
             skills_list = [s.strip() for s in user.skills.split(',') if s.strip()]
             resume_text_context = f"Candidate Skills: {', '.join(skills_list)}"
        else:
             resume_text_context = "Candidate Skills: Not provided."

    prompt = f"""Write a professional, enthusiastic, and concise cover letter for the position of {job_title} at {company_name}.

{resume_text_context}

Job Description: {job_description[:800] if job_description else 'Not provided'}

Tone: Professional, confident, and eager.
Length: 200-300 words.
Structure:
1. Opening: State interest in the role and company.
2. Body: Highlight relevant experience/skills from the resume content that match the job description.
3. Closing: Express desire for an interview.

Do not include placeholders like [Your Name] or [Date] at the top. Start directly with "Dear Hiring Manager,".
"""

    try:
        headers = {
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "Job Portal Cover Letter Generator"
        }
        
        payload = {
            "model": "x-ai/grok-3-mini-beta",
            "messages": [
                {"role": "system", "content": "You are a professional career coach helper. Write concise and effective cover letters based on the provided resume content."},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.7,
            "max_tokens": 800
        }
        
        response = requests.post(OPENROUTER_API_URL, json=payload, headers=headers, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            content = result.get('choices', [{}])[0].get('message', {}).get('content', '')
            return jsonify({'cover_letter': content.strip()}), 200
        else:
            return jsonify({'error': 'Failed to generate cover letter'}), 500
            
    except Exception as e:
        logger.error(f"Error generating cover letter: {e}")
        return jsonify({'error': str(e)}), 500
