# AstroDesk V2 - Astrologer CRM

AstroDesk V2 is a multi-practitioner workspace and CRM built for modern astrology consultation firms. The project demonstrates engineering principles, database modeling, and operational product thinking, solving real-world challenges for teams like Humara Pandit.

---

## Standout Features in V2

1. **Multi-Practitioner Architecture**: Upgraded the solo CRM into a multi-astrologer workspace. Consultations are linked to specific astrologers, supporting team management, workload distribution, and practitioner metrics.
2. **Dashboard Action Center**: An operational alert hub showcasing:
   - **Overdue Follow-ups**: Prompts scheduling for clients whose follow-up dates passed with no booked sessions.
   - **Unpaid Sessions**: Identifies unpaid completed sessions, allowing users to "Mark Paid" instantly and watch the monthly revenue update reactively.
   - **Recent Cancellations**: Prompts rescheduling for cancelled sessions.
3. **Advanced Client CRM Insights**: Replaced the "Zodiac Sign" column with **Lifetime Value (LTV)** and **Assigned Astrologer** metrics, reflecting real CRM product thinking.
4. **Interactive Slide-over Drawer**: Replaced the static modal with a premium 480px slide-over drawer for adding consultations. Supports active practitioner assignment, detailed session notes, remedies, and future follow-up dates.
5. **Business Intelligence Analytics**: Added an **Astrologer Performance** leaderboard matrix (tracking sessions, revenue, average fee, completion rates) and a **Monthly Revenue by Astrologer Stacked Area Chart** for tracking team revenue distribution over time.
6. **Robust Data Infrastructure**: Powered by **PostgreSQL (Neon)** for a deployment-ready, cloud-native storage engine, migrating away from SQLite.

---

## Visual Previews

### Dashboard Overview and Action Center
![Dashboard Overview](/screenshots/dashboard_overview.png)

### Clients Directory
![Clients Directory](/screenshots/clients_page.png)

### Client Details and Interactive Drawer
![Client Details](/screenshots/client_details.png)

### Consultations Log
![Consultations Log](/screenshots/consultations_page.png)

### Astrologers Team Management
![Astrologers Team](/screenshots/astrologers_team.png)

### Business Intelligence Analytics
![Analytics Dashboard](/screenshots/analytics_dashboard.png)

---

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL (Neon Tech)
- **ORM**: Prisma Client
- **Styling**: Tailwind CSS and Vanilla CSS Variables
- **Charts**: Recharts (Stacked Area and Bar Charts)
- **Icons**: Lucide React

---

## Getting Started

### 1. Installation
Clone the repository and install the dependencies:
```bash
npm install
```

### 2. Database Setup
Ensure you have your PostgreSQL connection string in a `.env` file at the root of the project:
```env
DATABASE_URL=""
```

Push the schema and generate the Prisma client:
```bash
npx prisma db push
npx prisma generate
```

### 3. Seeding the Database
Populate the database with rich test data (4 active/inactive astrologers, 12 clients, and 53 consultations distributed across Jan-Jun, including overdue follow-ups, cancellations, and future scheduled sessions):
```bash
npx prisma db seed
```

### 4. Running the App
Start the development server:
```bash
npm run dev
```

Open http://localhost:3000 in your browser.

---

## Verification and Quality Assurance
The application features a clean Next.js build compilation. To verify typings and optimizations:
```bash
npm run build
```
This compilation outputs static optimizations and dynamic route definitions.
