import ScrappedDatesCard from '@/components/dashboard/ScrappedDatesCard';
import Layout from 'components/Layout'

export default function ScrappedDatesPage() {
  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Recent Regulatory Activity
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              View recent regulatory documents and activity
            </p>
          </div>

          <ScrappedDatesCard daysBack={7} />
        </div>
      </div>
    </Layout>
  );
}
