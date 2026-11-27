#!/bin/bash
# Test profile and admin endpoints

LOGIN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"testverify@example.com","password":"password123"}')

TOKEN=$(echo "$LOGIN" | grep -o '"authToken":"[^"]*"' | cut -d'"' -f4)
echo "Login: $LOGIN"
echo ""
echo "Token: ${TOKEN:0:20}..."
echo ""

echo "=== GET /users/me ==="
curl -s http://localhost:5000/api/users/me -H "Authorization: Bearer $TOKEN"
echo ""
echo ""

echo "=== DONE ==="
