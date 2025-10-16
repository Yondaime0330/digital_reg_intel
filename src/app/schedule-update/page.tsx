import ScheduleUpdateCard from '@/components/dashboard/ScheduleUpdateCard';
import Layout from 'components/Layout'

export default function ScheduleUpdatePage() {
  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Document Update Status
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Monitor the status of document updates and processing
            </p>
          </div>

          <ScheduleUpdateCard />
        </div>
      </div>
    </Layout>
  );
}
