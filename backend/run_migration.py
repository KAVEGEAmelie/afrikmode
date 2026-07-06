#!/usr/bin/env python3
import subprocess
import os
import sys

# Change to backend directory
os.chdir('/home/am-lie-kaac/Desktop/N/porjets/porjet-thesymo/backend')

# Set environment variables to disable paging
env = os.environ.copy()
env['PAGER'] = 'cat'
env['LESS'] = ''

# Run the migration script
try:
    result = subprocess.run(['node', 'apply-payment-migration.js'], 
                          capture_output=True, 
                          text=True,
                          env=env,
                          timeout=15)
    
    print(result.stdout)
    if result.stderr:
        print("STDERR:", result.stderr)
    
    sys.exit(result.returncode)
except subprocess.TimeoutExpired:
    print("Migration script timed out")
    sys.exit(1)
except Exception as e:
    print(f"Error running migration: {e}")
    sys.exit(1)
