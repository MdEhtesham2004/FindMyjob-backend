# External Jobs Aggregator Routes
# Fetches REAL jobs from free public APIs: RemoteOK, Arbeitnow, Remotive

from flask import Blueprint, request, jsonify
import requests
from datetime import datetime
import logging
import time
from threading import Lock

# Simple TTL Cache for external job APIs
class TTLCache:
    """Thread-safe cache with time-to-live expiration"""
    def __init__(self, ttl_seconds=300):  # 5 minutes default
        self.ttl = ttl_seconds
        self.cache = {}
        self.lock = Lock()
    
    def get(self, key):
        with self.lock:
            if key in self.cache:
                data, timestamp = self.cache[key]
                if time.time() - timestamp < self.ttl:
                    return data
                else:
                    del self.cache[key]
        return None
    
    def set(self, key, value):
        with self.lock:
            self.cache[key] = (value, time.time())
    
    def clear(self):
        with self.lock:
            self.cache.clear()

# Initialize cache with 5 minute TTL
jobs_cache = TTLCache(ttl_seconds=300)

external_jobs_bp = Blueprint('external_jobs', __name__, url_prefix='/api/external-jobs')

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# API endpoints (free, no auth required)
REMOTEOK_API = 'https://remoteok.com/api'
ARBEITNOW_API = 'https://arbeitnow.com/api/job-board-api'
REMOTIVE_API = 'https://remotive.io/api/remote-jobs'


def fetch_remoteok_jobs():
    """Fetch jobs from RemoteOK API (with caching)"""
    # Check cache first
    cached = jobs_cache.get('remoteok')
    if cached is not None:
        logger.info("Returning cached RemoteOK jobs")
        return cached
    
    jobs = []
    try:
        response = requests.get(REMOTEOK_API, headers={'User-Agent': 'JobPortal/1.0'}, timeout=10)
        if response.status_code == 200:
            data = response.json()
            # First item is metadata, skip it
            for item in data[1:]:
                if isinstance(item, dict):
                    jobs.append({
                        'id': f"remoteok-{item.get('id', '')}",
                        'title': item.get('position', 'Unknown'),
                        'company': item.get('company', 'Unknown'),
                        'location': item.get('location', 'Remote'),
                        'salary': item.get('salary', 'Not disclosed'),
                        'job_type': 'Remote',
                        'experience': '',
                        'source': 'RemoteOK',
                        'source_url': item.get('url', f"https://remoteok.com/remote-jobs/{item.get('id', '')}"),
                        'posted_date': item.get('date', '')[:10] if item.get('date') else '',
                        'skills': item.get('tags', [])[:5],
                        'description': item.get('description', '')[:200] + '...' if item.get('description') else ''
                    })
    except Exception as e:
        logger.error(f"Error fetching RemoteOK jobs: {e}")
    
    # Cache the results
    if jobs:
        jobs_cache.set('remoteok', jobs)
    return jobs


def fetch_arbeitnow_jobs():
    """Fetch jobs from Arbeitnow API (with caching)"""
    # Check cache first
    cached = jobs_cache.get('arbeitnow')
    if cached is not None:
        logger.info("Returning cached Arbeitnow jobs")
        return cached
    
    jobs = []
    try:
        response = requests.get(ARBEITNOW_API, timeout=10)
        if response.status_code == 200:
            data = response.json()
            for item in data.get('data', []):
                jobs.append({
                    'id': f"arbeitnow-{item.get('slug', '')}",
                    'title': item.get('title', 'Unknown'),
                    'company': item.get('company_name', 'Unknown'),
                    'location': item.get('location', 'Remote'),
                    'salary': 'Not disclosed',
                    'job_type': 'Remote' if item.get('remote', False) else 'On-site',
                    'experience': '',
                    'source': 'Arbeitnow',
                    'source_url': item.get('url', ''),
                    'posted_date': item.get('created_at', '')[:10] if item.get('created_at') else '',
                    'skills': item.get('tags', [])[:5],
                    'description': item.get('description', '')[:200] + '...' if item.get('description') else ''
                })
    except Exception as e:
        logger.error(f"Error fetching Arbeitnow jobs: {e}")
    
    # Cache the results
    if jobs:
        jobs_cache.set('arbeitnow', jobs)
    return jobs


def fetch_remotive_jobs():
    """Fetch jobs from Remotive API (with caching)"""
    # Check cache first
    cached = jobs_cache.get('remotive')
    if cached is not None:
        logger.info("Returning cached Remotive jobs")
        return cached
    
    jobs = []
    try:
        response = requests.get(REMOTIVE_API, timeout=10)
        if response.status_code == 200:
            data = response.json()
            for item in data.get('jobs', []):
                jobs.append({
                    'id': f"remotive-{item.get('id', '')}",
                    'title': item.get('title', 'Unknown'),
                    'company': item.get('company_name', 'Unknown'),
                    'location': item.get('candidate_required_location', 'Remote'),
                    'salary': item.get('salary', 'Not disclosed') or 'Not disclosed',
                    'job_type': item.get('job_type', 'Remote'),
                    'experience': '',
                    'source': 'Remotive',
                    'source_url': item.get('url', ''),
                    'posted_date': item.get('publication_date', '')[:10] if item.get('publication_date') else '',
                    'skills': item.get('tags', [])[:5] if item.get('tags') else [],
                    'description': item.get('description', '')[:200] + '...' if item.get('description') else ''
                })
    except Exception as e:
        logger.error(f"Error fetching Remotive jobs: {e}")
    
    # Cache the results
    if jobs:
        jobs_cache.set('remotive', jobs)
    return jobs


@external_jobs_bp.route('', methods=['GET'])
def get_external_jobs():
    """
    Get aggregated jobs from real external sources
    Query params: search, location, source, page, per_page
    """
    search = request.args.get('search', '').lower()
    location = request.args.get('location', '').lower()
    source_filter = request.args.get('source', '')
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    
    all_jobs = []
    
    # Fetch from selected sources
    if not source_filter or source_filter == 'RemoteOK':
        all_jobs.extend(fetch_remoteok_jobs())
    
    if not source_filter or source_filter == 'Arbeitnow':
        all_jobs.extend(fetch_arbeitnow_jobs())
    
    if not source_filter or source_filter == 'Remotive':
        all_jobs.extend(fetch_remotive_jobs())
    
    # Apply filters
    filtered_jobs = []
    for job in all_jobs:
        if search and search not in job['title'].lower() and search not in job['company'].lower():
            continue
        if location and location not in job['location'].lower():
            continue
        filtered_jobs.append(job)
    
    # Sort by date (newest first)
    filtered_jobs.sort(key=lambda x: x.get('posted_date', ''), reverse=True)
    
    # Pagination
    total = len(filtered_jobs)
    start = (page - 1) * per_page
    end = start + per_page
    paginated_jobs = filtered_jobs[start:end]
    
    return jsonify({
        'jobs': paginated_jobs,
        'total': total,
        'page': page,
        'per_page': per_page,
        'pages': (total + per_page - 1) // per_page if total > 0 else 1,
        'sources': ['RemoteOK', 'Arbeitnow', 'Remotive']
    })


@external_jobs_bp.route('/sources', methods=['GET'])
def get_sources():
    """Get list of available job sources"""
    return jsonify({
        'sources': [
            {'id': 'remoteok', 'name': 'RemoteOK', 'description': 'Remote jobs worldwide'},
            {'id': 'arbeitnow', 'name': 'Arbeitnow', 'description': 'European tech jobs'},
            {'id': 'remotive', 'name': 'Remotive', 'description': 'Remote jobs for developers'}
        ]
    })
