#!/bin/bash
# Test API connection and logging

echo "Testing GET /api/health..."
curl -v http://localhost:9999/api/health

echo -e "\n\nIf you see '200 OK', the backend is reachable."
echo "Check the backend console for logs."
