import cron from 'node-cron';
import { neon } from '@neondatabase/serverless';
import nodemailer from 'nodemailer';
import 'dotenv/config';

// 1. Initialize Postgres connection
const sql = neon(process.env.DATABASE_URL);

// 2. Transporter Initialization
let transporter = null;
async function getTransporter() {
    if (transporter) return transporter;

    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT || 587,
            secure: process.env.SMTP_PORT == 465,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD,
            },
        });
    } else {
        console.log("No SMTP details found. Using Ethereal Fallback for Worker...");
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });
    }
    return transporter;
}

// 3. Main Daily Cron Job
// Set to run every day at 8:00 AM ('0 8 * * *'). 
// Note: for development/testing, change to '* * * * *' to run every minute.
const SCHEDULE = '0 8 * * *';

console.log(`Starting Scheduled Email Worker (Schedule: ${SCHEDULE})`);

// Temporarily disabled per user request
// cron.schedule(SCHEDULE, async () => {
console.log(`[Worker] Email dispatcher is currently disabled.`);
const runEmailWorker = async () => {
    console.log(`[Worker] Running scheduled email dispatch at ${new Date().toISOString()}...`);

    try {
        // A. Find users who have email_reminders toggled ON
        const profiles = await sql`
      SELECT p.user_id, u.email, u.name 
      FROM user_profiles p
      JOIN auth_users u ON p.user_id::text = u.id::text
      WHERE (p.notification_preferences->>'email_reminders')::boolean = true
    `;

        if (profiles.length === 0) {
            console.log("[Worker] No active users have email reminders enabled.");
            return;
        }

        const mailer = await getTransporter();

        // B. For each user, fetch their pending tasks and send the summary
        for (const profile of profiles) {
            // Gather pending or in-progress tasks
            const tasks = await sql`
        SELECT title, status, due_date 
        FROM tasks 
        WHERE user_id = ${profile.user_id} 
          AND status IN ('todo', 'in_progress')
        ORDER BY due_date ASC NULLS LAST
        LIMIT 5
      `;

            if (tasks.length === 0) continue; // Don't email if they have nothing to do!

            const taskItemsHtml = tasks.map(t => `
        <li style="margin-bottom: 10px; padding: 10px; background: #fdfdfd; border-radius: 6px; border-left: 4px solid #8B70F6;">
          <strong>${t.title}</strong> (${t.status === 'in_progress' ? 'In Progress' : 'To Do'})
          <br/><span style="font-size: 12px; color: #666;">Due: ${t.due_date ? new Date(t.due_date).toLocaleDateString() : 'Anytime'}</span>
        </li>
      `).join('');

            const emailHtml = `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; color: #333;">
          <h2 style="color: #0D0D0D;">Good Morning, ${profile.name || 'Student'}! 👋</h2>
          <p>Here is your daily study planner summary to help you stay on track.</p>
          
          <h3 style="margin-top: 30px; border-bottom: 1px solid #eaeaea; padding-bottom: 5px;">Your Top Pending Tasks:</h3>
          <ul style="list-style: none; padding: 0;">
            ${taskItemsHtml}
          </ul>

          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eaeaea; text-align: center; font-size: 12px; color: #999;">
            <p>You received this because "Email Reminders" is turned on in your Study Planner settings.</p>
            <a href="http://localhost:5173/settings" style="color: #8B70F6;">Update Preferences</a>
          </div>
        </div>
      `;

            const info = await mailer.sendMail({
                from: process.env.EMAIL_FROM || '"Study Planner Digest" <noreply@studyplanner.com>',
                to: profile.email,
                subject: "Your Daily Study Planner Digest 📚",
                html: emailHtml,
            });

            console.log(`[Worker] Sent daily digest to ${profile.email}`);

            if (!process.env.SMTP_HOST) {
                console.log(`[Worker] PREVIEW LINK: ${nodemailer.getTestMessageUrl(info)}`);
            }
        }

        console.log("[Worker] Complete! Sleeping until next schedule.");

    } catch (err) {
        console.error("[Worker] Fatal Error during cron execution:", err);
    }
};

