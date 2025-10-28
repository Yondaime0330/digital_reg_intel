# Assessment Preferences Implementation

## Overview
This implementation adds the ability to remember and pre-select user selections on the scorecard assessment page (https://www.digitalregintel.com/scorecard/assessment).

## Features Implemented

### 1. Database Model
- **File**: `src/models/AssessmentPreference.ts`
- **Collection**: `assessment_preferences`
- **Fields**:
  - `user_id`: String (indexed)
  - `company_id`: String
  - `preferences`: Object containing all assessment answers
  - `created_at`: Date
  - `updated_at`: Date

### 2. API Endpoints
- **File**: `src/app/api/assessment-preferences/route.ts`
- **GET**: Retrieve user's saved preferences
  - Query param: `userId`
  - Returns: User's most recent preferences or null if none exist
- **POST**: Save user's preferences
  - Body: `{ userId, companyId, preferences }`
  - Upserts preferences (updates if exists, creates if not)

### 3. Frontend Integration
- **File**: `src/components/scorecard/assessment.tsx`
- **Features**:
  - Loads saved preferences on component mount
  - Shows loading state while preferences are being loaded
  - Automatically saves preferences when user makes selections
  - Converts between frontend format and API format
  - Handles both single-select (Yes/No) and multi-select questions

## Data Flow

1. **On Page Load**:
   - Component shows loading state
   - Fetches user's saved preferences from API
   - Converts API format to frontend format
   - Pre-selects all saved answers
   - Hides loading state

2. **On User Selection**:
   - User selects/deselects an option
   - Component updates local state
   - Automatically saves preferences to API
   - Converts frontend format to API format

3. **On Form Submit**:
   - Proceeds with normal scorecard generation
   - Uses current selections (which are already saved)

## Format Conversion

The implementation handles conversion between frontend display names and API abbreviations:

### Industry Focus
- Frontend: "Artificial Intelligence" → API: "AI"
- Frontend: "Decentralized Finance (DeFi)" → API: "DeFi"
- Frontend: "Cryptocurrency" → API: "Crypto"

### Jurisdictions
- Frontend: "United States" → API: "US"
- Frontend: "United Kingdom" → API: "UK"
- Frontend: "European Union" → API: "EU"
- Frontend: "Asia" → API: "Others"

### Boolean Questions
- Frontend: "Yes"/"No" → API: true/false

## Testing

A test script is provided at `test-assessment-preferences.js` to verify the API endpoints work correctly.

## Benefits

1. **User Experience**: Users don't need to re-enter their selections every time
2. **Efficiency**: Faster scorecard generation for returning users
3. **Consistency**: Selections are preserved across sessions
4. **Automatic**: No user action required - preferences are saved automatically

## Database Indexes

The following indexes are created for optimal performance:
- `user_id` (for fast user lookups)
- `company_id` (for company-based queries)
- `updated_at` (for sorting by most recent)

## Error Handling

- Graceful fallback if preferences can't be loaded
- Console logging for debugging
- No impact on normal assessment flow if preferences fail
