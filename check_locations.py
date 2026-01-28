import requests
import json

def check_apis():
    print("Checking Arbeitnow...")
    try:
        r = requests.get('https://www.arbeitnow.com/api/job-board-api')
        data = r.json()
        india_jobs = [j for j in data.get('data', []) if 'India' in j.get('location', '') or 'Hyderabad' in j.get('location', '')]
        print(f"Found {len(india_jobs)} India/Hyderabad jobs in first page of Arbeitnow.")
        if india_jobs:
            print(india_jobs[0])
    except Exception as e:
        print(e)
        
    print("\nChecking RemoteOK...")
    try:
        r = requests.get('https://remoteok.com/api')
        data = r.json()
        # RemoteOK is usually remote, but might have 'India' allowed
        india_jobs = [j for j in data if isinstance(j, dict) and 'India' in j.get('location', '')]
        print(f"Found {len(india_jobs)} India jobs in RemoteOK.")
    except Exception as e:
        print(e)

check_apis()
