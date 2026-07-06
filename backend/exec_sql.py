#!/usr/bin/env python3
import subprocess
import os

sql_file = '/home/am-lie-kaac/Desktop/N/porjets/porjet-thesymo/backend/update_payment_constraint.sql'

# Read credentials from config.env
config = {}
with open('/home/am-lie-kaac/Desktop/N/porjets/porjet-thesymo/backend/config.env', 'r') as f:
    for line in f:
        line = line.strip()
        if line and not line.startswith('#') and '=' in line:
            key, value = line.split('=', 1)
            config[key] = value

# Extract database config
db_host = config.get('DB_HOST', 'localhost')
db_port = config.get('DB_PORT', '5432')
db_name = config.get('DB_NAME', 'afrikmode_db')
db_user = config.get('DB_USER', 'postgres')
db_password = config.get('DB_PASSWORD', 'amelie')

# Set password in environment
env = os.environ.copy()
env['PGPASSWORD'] = db_password

try:
    # Run psql with SQL file
    cmd = [
        'psql',
        '-h', db_host,
        '-p', db_port,
        '-U', db_user,
        '-d', db_name,
        '-f', sql_file
    ]
    
    result = subprocess.run(cmd, capture_output=True, text=True, env=env, timeout=15)
    
    print("STDOUT:")
    print(result.stdout)
    
    if result.stderr:
        print("\nSTDERR:")
        print(result.stderr)
    
    if result.returncode == 0:
        print("\n✓ Migration applied successfully!")
    else:
        print(f"\n❌ Migration failed with code {result.returncode}")
    
except subprocess.TimeoutExpired:
    print("Command timed out")
except Exception as e:
    print(f"Error: {e}")
