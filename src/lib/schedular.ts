import cron from 'node-cron';

export function startScheduler() {
  // Cron expression for every 2 minutes: '*/2 * * * *'
  cron.schedule('*/2 * * * *', async () => {
    console.log('Cron job running every 2 minutes:', new Date().toLocaleString());

    try {
      const response = await fetch('http://digitalregintel.com/api/alert-preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: [
            {
              user_id: 'local-user-id',
              risk_level: 'High',
              alert_frequency: 'Every 2 min',
              preferred_agencies: [],
              preferred_jurisdictions: [],
              preferred_domains: [],
            },
          ],
          message: 'Scheduled job running on local',
        }),
      });

      const result = await response.json();
      console.log('Response from API:', result);
    } catch (err) {
      console.error('Error hitting API:', err);
    }
  });
}
