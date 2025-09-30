/**
 * MongoDB Client Wrapper
 * This file provides compatibility layer for components migrating from Supabase to MongoDB
 */

import { connectToMongoDB } from './mongodb';
import {
  User,
  UserMetadata,
  ComplianceReport,
  ScorecardItem,
  Session,
  Message,
  OTPCode,
  AlertPreference,
  AIAlertResult,
  RegulationRead,
  CompanyProfile,
  Regulation,
} from '@/models';

// Create a MongoDB client wrapper that mimics some Supabase patterns
// Helper function to get the appropriate model
function _getModel(tableName: string): any {
  const modelMap: Record<string, any> = {
    profiles: User,
    user_metadata: UserMetadata,
    compliance_reports: ComplianceReport,
    scorecard_items: ScorecardItem,
    sessions: Session,
    messages: Message,
    otp_codes: OTPCode,
    alert_preferences: AlertPreference,
    ai_alert_results: AIAlertResult,
    regulation_reads: RegulationRead,
    company_profiles: CompanyProfile,
    regulations: Regulation,
    regulation_feed_cache: Regulation, // Alias
  };

  return modelMap[tableName] || User; // Default to User if not found
}

export const mongoClient = {
  async from(table: string) {
    await connectToMongoDB();

    const operations = {
      // Select operation
      select: (fields?: string) => {
        const query = _getModel(table).find({});

        if (fields && fields !== '*') {
          const fieldArray = fields.split(',').map((f) => f.trim());
          const projection = fieldArray.reduce((acc, field) => {
            acc[field] = 1;
            return acc;
          }, {} as any);
          query.select(projection);
        }

        return {
          ...query,
          eq: (field: string, value: any) => {
            query.where(field).equals(value);
            return {
              ...query,
              single: async () => {
                try {
                  const result = await query.findOne().lean().exec();
                  return { data: result, error: null };
                } catch (error) {
                  return { data: null, error };
                }
              },
              limit: (n: number) => {
                query.limit(n);
                return {
                  ...query,
                  exec: async () => {
                    try {
                      const results = await query.lean().exec();
                      return { data: results, error: null };
                    } catch (error) {
                      return { data: null, error };
                    }
                  },
                };
              },
            };
          },
          order: (field: string, options?: { ascending: boolean }) => {
            const sortOrder = options?.ascending ? 1 : -1;
            query.sort({ [field]: sortOrder });
            return {
              ...query,
              limit: (n: number) => {
                query.limit(n);
                return {
                  ...query,
                  single: async () => {
                    try {
                      const result = await query.findOne().lean().exec();
                      return { data: result, error: null };
                    } catch (error) {
                      return { data: null, error };
                    }
                  },
                };
              },
            };
          },
        };
      },

      // Insert operation
      insert: async (data: any): Promise<{ data: any; error: any }> => {
        try {
          const Model = _getModel(table);
          const result = await Model.create(data);
          return { data: result, error: null };
        } catch (error) {
          return { data: null, error };
        }
      },

      // Upsert operation
      upsert: async (data: any): Promise<{ data: any; error: any; select?: () => any }> => {
        try {
          const Model = _getModel(table);
          const idField = data.user_id ? 'user_id' : data.id ? 'id' : '_id';
          const result = await Model.findOneAndUpdate({ [idField]: data[idField] }, data, {
            upsert: true,
            new: true,
          });
          return {
            data: [result],
            error: null,
            select: () => ({ data: [result], error: null }),
          };
        } catch (error) {
          return { data: null, error };
        }
      },

      // Update operation
      update: (data: any) => ({
        eq: async (field: string, value: any): Promise<{ data: any; error: any }> => {
          try {
            const Model = _getModel(table);
            const result = await Model.findOneAndUpdate({ [field]: value }, data, {
              new: true,
            });
            return { data: result, error: null };
          } catch (error) {
            return { data: null, error };
          }
        },
      }),

      // Delete operation
      delete: () => ({
        eq: async (field: string, value: any) => {
          try {
            const Model = _getModel(table);
            await Model.deleteMany({ [field]: value });
            return { error: null };
          } catch (error) {
            return { error };
          }
        },
      }),
    };

    return operations;
  },

  // Auth placeholder (for components that use supabase.auth)
  auth: {
    getUser: async (token?: string) => {
      // This would need custom JWT implementation
      // For now, return placeholder
      return { data: { user: null }, error: new Error('Auth not implemented in MongoDB client') };
    },
    signUp: async (credentials: any) => {
      return { data: null, error: new Error('Auth not implemented in MongoDB client') };
    },
    signIn: async (credentials: any) => {
      return { data: null, error: new Error('Auth not implemented in MongoDB client') };
    },
  },

  // Storage placeholder
  storage: {
    from: (bucket: string) => ({
      upload: async (path: string, file: any) => {
        return { data: null, error: new Error('Storage not implemented in MongoDB client') };
      },
      getPublicUrl: (path: string) => {
        return { data: { publicUrl: '' } };
      },
    }),
  },
};

// Export as default for drop-in replacement
export default mongoClient;
