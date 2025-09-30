# MongoDB Migration Guide

## Overview

This project has been migrated from Supabase to MongoDB. Below are the key changes and how to work with the new database setup.

## Database Configuration

### Connection String

The MongoDB connection is configured in `.env.local`:

```
MONGODB_URI=mongodb+srv://jamesunicorn46:V6vDTrjgl04mzfi1@regintelx.vhaehff.mongodb.net/
MONGODB_DB_NAME=regintelx
```

### Collections

The following collections are now available in MongoDB:

1. **regulations** - Regulatory documents from Federal Register and EUR-LEX
2. **selected_docs** - User-selected regulatory documents
3. **scorecards** - Compliance scorecards
4. **profiles** - User profiles
5. **user_metadata** - Additional user information
6. **compliance_reports** - Compliance assessment reports
7. **scorecard_items** - Individual scorecard items
8. **sessions** - User chat sessions
9. **messages** - Chat messages
10. **otp_codes** - One-time password codes
11. **alert_preferences** - User alert preferences
12. **ai_alert_results** - AI-generated alert results
13. **regulation_reads** - Track which regulations users have read
14. **company_profiles** - Company profile information

## Using MongoDB in Your Code

### Import Models

```typescript
import { connectToMongoDB } from '@/lib/mongodb';
import { User, Regulation, ComplianceReport } from '@/models';
```

### Connect to Database

```typescript
await connectToMongoDB();
```

### Query Examples

#### Find One Document

```typescript
const user = await User.findById(userId).lean().exec();
```

#### Find Multiple Documents

```typescript
const regulations = await Regulation.find({ source: 'Federal Register' })
  .sort({ sortDate: -1 })
  .limit(10)
  .lean()
  .exec();
```

#### Create Document

```typescript
const newUser = await User.create({
  email: 'user@example.com',
  username: 'username',
  has_paid: false,
  twofa_enabled: false,
});
```

#### Update Document

```typescript
const updated = await User.findByIdAndUpdate(userId, { has_paid: true }, { new: true });
```

#### Upsert Document

```typescript
const preference = await AlertPreference.findOneAndUpdate(
  { user_id: userId },
  { risk_level: 'high', updated_at: new Date() },
  { upsert: true, new: true }
);
```

#### Delete Document

```typescript
await OTPCode.deleteMany({ email: userEmail });
```

## Migration Status

### ✅ Completed

- [x] MongoDB connection setup
- [x] All Mongoose schemas created
- [x] API routes migrated:
  - `/api/regmonitor`
  - `/api/regmonitor/[id]`
  - `/api/submit-assessment`
  - `/api/update-profile`
  - `/api/verify-otp`
  - `/api/alert-preferences` (partially)

### 🚧 In Progress

- [ ] Frontend components migration
- [ ] Authentication system (requires custom JWT implementation)
- [ ] File storage (requires alternative to Supabase Storage)

### ⚠️ Known Issues

1. **Authentication**: The auth system still references Supabase. Need to implement custom JWT authentication.
2. **File Storage**: Profile images and documents still use Supabase Storage. Need to implement alternative (e.g., AWS S3, Cloudinary).
3. **Real-time Updates**: Supabase real-time subscriptions need to be replaced with Socket.io or similar.

## Data Structure Examples

### Federal Register Regulation

```json
{
  "title": "Framework for Artificial Intelligence Diffusion",
  "published_date": "2025-01-15",
  "agencies": ["Department of Commerce"],
  "document_number": "2025-00636",
  "source": "Federal Register",
  "summary": "...",
  "matter": "HIGH",
  "keywords": ["artificial intelligence", "ai governance"]
}
```

### EUR-LEX Regulation

```json
{
  "celex": "32024R1689",
  "title": "Regulation (EU) 2024/1689...",
  "source": "EUR-LEX",
  "in_force": true,
  "summary": "...",
  "matter": "HIGH",
  "keywords": ["artificial intelligence"]
}
```

### Scorecard/Selected Doc

```json
{
  "input": {
    "industry_focus": ["AI"],
    "jurisdictions": ["US"],
    "digital_assets": true,
    "used_docs": {
      "docs": [{ "source": "EUR-LEX", "celex": "32024R1689" }],
      "updated_at": "2025-06-26T00:00:00.000Z"
    }
  },
  "result": {
    "risk_summary": "...",
    "compliance_score": 4,
    "recommended_actions": ["..."]
  }
}
```

## Best Practices

1. **Always use `.lean()`**: When you don't need Mongoose document methods, use `.lean()` for better performance.

2. **Connection Management**: The connection is cached, but always call `connectToMongoDB()` at the start of API routes.

3. **Error Handling**: Wrap database operations in try-catch blocks.

4. **Indexes**: All models have appropriate indexes defined. Monitor query performance and add more as needed.

5. **Timestamps**: Most models use Mongoose timestamps (`createdAt`, `updatedAt`).

## Testing

Before deploying, test all API endpoints:

```bash
# Start development server
npm run dev

# Test endpoints
curl http://localhost:4028/api/regmonitor
curl http://localhost:4028/api/regmonitor/[id]
```

## Rollback Plan

If you need to rollback to Supabase:

1. Restore the original `supabaseClient.ts` file
2. Revert API route changes
3. Remove MongoDB dependencies from `package.json`

## Support

For questions or issues with the migration, contact the development team or refer to:

- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [MongoDB Node.js Driver](https://mongodb.github.io/node-mongodb-native/)
