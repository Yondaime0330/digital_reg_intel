import cron from 'node-cron';
// import { sendWeeklyAlertEmail } from '../pages/api/alerttest';

cron.schedule('0 8 * * 1', async () => {
  console.log("⏰ Weekly Alert Job Triggered -", new Date().toLocaleString());
//   await sendWeeklyAlertEmail();
});