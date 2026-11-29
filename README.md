# KlarityEdge Marketing Website

A modern, premium marketing website for KlarityEdge built with Next.js 14 (App Router), Tailwind CSS, Prisma, and Resend.

## Features
- **Dynamic UI:** Glassmorphism design and micro-animations via Framer Motion.
- **Responsive Layout:** fully responsive across mobile, tablet, and desktop.
- **Server-Side API:** `/api/signup` route for lead capture.
- **Validation:** Client & Server-side validation using Zod and libphonenumber-js.
- **Database Integration:** MySQL integration using Prisma ORM.
- **Email Automation:** Automated welcome emails powered by Resend.

---

## Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create a `.env` file in the root directory based on `.env.example` (or configure the following variables):

```env
# Database connection string (MySQL)
DATABASE_URL="mysql://username:password@localhost:3306/klarityedge"

# Resend API Key for Email automation
RESEND_API_KEY="re_123456789"

# Team notification email for new leads
TEAM_NOTIFICATION_EMAIL="team@klarityedge.com"

# Gmail SMTP credentials (fallback email method)
# GMAIL_PASS must be a Gmail App Password (16-character), not your real password
# Generate at: Google Account → Security → 2-Step Verification → App Passwords
GMAIL_USER="your-gmail-address@gmail.com"
GMAIL_PASS="your-16-character-app-password"
```

### 3. Initialize Database
Run the following commands to push the Prisma schema to your MySQL database and generate the Prisma Client:
```bash
npx prisma generate
npx prisma db push
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deployment to GoDaddy VPS

The application is built to run as a standard Node.js server to be deployed on a VPS (like GoDaddy Ubuntu) behind Nginx.

### 1. Prerequisites on the VPS
Ensure you have the following installed on your GoDaddy VPS:
- Node.js (v18+) and npm
- PM2 (Process Manager): `sudo npm install -g pm2`
- Nginx: `sudo apt install nginx`

### 2. Install & Secure MySQL Database
Install MySQL Server:
```bash
sudo apt update
sudo apt install -y mysql-server
```

Run the security script:
```bash
sudo mysql_secure_installation
```

Create the database and a dedicated user:
```bash
sudo mysql -u root -p
```
Run the following SQL snippet:
```sql
CREATE DATABASE klarityedge;
CREATE USER 'klarityuser'@'localhost' IDENTIFIED BY 'StrongPasswordHere123!';
GRANT ALL PRIVILEGES ON klarityedge.* TO 'klarityuser'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. Install phpMyAdmin (Table Viewer)
To view leads in a simple browser-based table:
```bash
sudo apt install -y phpmyadmin php-mbstring php-zip php-gd php-json php-curl
```
During installation, select `apache2` (or configure for Nginx) and say "Yes" to using `dbconfig-common`. Access it via `http://your_server_ip/phpmyadmin` to browse the `Lead` table.

### 4. Apply Database Migrations & Build the Application
On your VPS, navigate to the project directory, back up the database, apply pending Prisma migrations (never skip this when `prisma/schema.prisma` changes), and build the Next.js app:
```bash
# Optional safety backup before applying migrations
mysqldump -u klarityuser -p klarityedge > ~/klarityedge_backup_$(date +%F_%H%M%S).sql

npm install
npx prisma migrate deploy
npx prisma generate
npm run build
```
> **Note:** On subsequent updates, run `./deploy.sh` on the VPS so `git pull`, `npm install`, `npx prisma migrate deploy`, `npx prisma migrate status`, `npx prisma generate`, `npm run build`, and `pm2 restart` always run together in order. If you also deploy to Vercel, note that `vercel build` runs `prisma generate && next build` only—you must still run `npx prisma migrate deploy` against your production database.

### 5. Start with PM2
Start the Next.js server using PM2 so it runs in the background and restarts on crashes or server reboots:
```bash
pm2 start npm --name "klarityedge" -- start
pm2 save
pm2 startup
```

### 6. Configure Nginx Reverse Proxy
Create a file `/etc/nginx/sites-available/klarityedge`:
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://123.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```
Enable the site and restart Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/klarityedge /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 7. Automated Backups (Recommended)
Since this is a self-hosted MySQL DB, it's highly recommended to set up a weekly cron job using `mysqldump` to back up your database.
Open crontab:
```bash
crontab -e
```
Add a line to back up the database every Sunday at 3 AM:
```bash
0 3 * * 0 mysqldump -u klarityuser -p'StrongPasswordHere123!' klarityedge > /path/to/backups/klarityedge_$(date +\%F).sql
```

---

## Testing & Verification

### Database Health Check
Test the database connection by visiting `/api/health` in your browser or using curl:
```bash
curl http://localhost:3000/api/health
```
This will return JSON indicating whether the database is connected and the current lead count.

### Test Email Send
To verify the entire pipeline (database read + email send) works correctly without resubmitting the form:

1. Ensure you have at least one lead in the database (submit the contact form first)
2. Run the test email script:
```bash
npx tsx scripts/test-email.ts
```

This script will:
- Connect to the database and verify the connection
- Fetch the most recent lead entry
- Send the actual welcome email template to that lead's email address
- Log clearly whether the email sent successfully or failed, including the full error if it failed

If the database has no entries, the script will inform you clearly rather than crashing.

---

## Email Configuration

### Primary Method: Titan Email SMTP (Business Mailbox)
The application sends transactional and notification emails using Titan Email SMTP via Nodemailer:
- **Host**: `smtp.titan.email`
- **Port**: `465`
- **Encryption**: SSL/TLS (`secure: true`)
- **Credentials**:
  - `TITAN_EMAIL`: Your full business email address (e.g., `contact@klarityedge.com`)
  - `TITAN_EMAIL_PASSWORD`: Your Titan mailbox password

### Fallback Method: Resend
If configured with a valid `RESEND_API_KEY`, the application can use Resend as an automatic fallback if Titan SMTP delivery fails.


