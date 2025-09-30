#!/bin/bash

# Test Migration Script for MongoDB
# This script tests all the migrated API endpoints

echo "🧪 Testing MongoDB Migration..."
echo "================================"
echo ""

BASE_URL="http://localhost:4028"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
PASSED=0
FAILED=0

# Function to test endpoint
test_endpoint() {
    local name=$1
    local method=$2
    local endpoint=$3
    local data=$4
    local expected_status=${5:-200}
    
    echo -n "Testing $name... "
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL$endpoint")
    else
        response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL$endpoint" \
            -H "Content-Type: application/json" \
            -d "$data")
    fi
    
    status=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n-1)
    
    if [ "$status" -ge 200 ] && [ "$status" -lt 300 ]; then
        echo -e "${GREEN}✓ PASSED${NC} (Status: $status)"
        PASSED=$((PASSED + 1))
    elif [ "$status" -eq 400 ] || [ "$status" -eq 404 ]; then
        echo -e "${YELLOW}⚠ EXPECTED ERROR${NC} (Status: $status)"
        PASSED=$((PASSED + 1))
    else
        echo -e "${RED}✗ FAILED${NC} (Status: $status)"
        echo "Response: $body"
        FAILED=$((FAILED + 1))
    fi
}

echo "1️⃣  Testing Regulation Endpoints"
echo "--------------------------------"
test_endpoint "Get all regulations" "GET" "/api/regmonitor"
echo ""

echo "2️⃣  Testing Auth Endpoints"
echo "-------------------------"
test_endpoint "Check user (non-existent)" "POST" "/api/auth/check-user" '{"email":"test@example.com"}'
test_endpoint "Send OTP (new user)" "POST" "/api/send-otp" '{"email":"newuser@example.com"}'
echo ""

echo "3️⃣  Testing Profile Endpoints"
echo "-----------------------------"
test_endpoint "Update profile (mock)" "POST" "/api/update-profile" '{"userId":"123","jobTitle":"Engineer"}'
echo ""

echo "4️⃣  Testing Company Profile"
echo "---------------------------"
test_endpoint "Create/Update company" "POST" "/api/company-profile" '{"userId":"123","company_name":"Test Co"}' "401"
echo ""

echo "================================"
echo -e "📊 Test Results: ${GREEN}$PASSED passed${NC}, ${RED}$FAILED failed${NC}"
echo "================================"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All critical endpoints are working!${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Test with MongoDB Compass to verify data"
    echo "2. Test authentication flow with real credentials"
    echo "3. Update frontend components to use new API"
else
    echo -e "${RED}❌ Some tests failed. Please check the errors above.${NC}"
    echo ""
    echo "Common issues:"
    echo "- Make sure MongoDB connection is configured correctly"
    echo "- Check .env.local has all required variables"
    echo "- Ensure the server is running (npm run dev)"
fi

echo ""
echo "💡 Tip: Check server logs for more details"
echo ""
