#!/bin/bash
# This script will show remaining Supabase references
echo "Remaining Supabase references:"
grep -r "supabase\." src/components --include="*.tsx" -n | head -30
