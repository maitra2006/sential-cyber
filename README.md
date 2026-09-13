# SentinelCyber

**Predictive Cash-Out & Intelligence System**

SentinelCyber is an enterprise-grade cyber intelligence and fraud detection platform engineered to predict, detect, and neutralize organized cyber-crime syndicate cash-out vectors and mule account networks in real time.

---

## Key Features

- **Predictive Risk Modeling**: Dynamic risk score forecasting and anomaly detection for impending fraudulent cash-out operations.
- **Geographic Hotspot Mapping**: Real-time geolocation visualization of high-risk threat clusters and ATM / branch cash-out hotspots.
- **Mule Cash-Out Flow Visualizer**: Sankey & graph analytics visualizing funds flow across suspect accounts and intermediary mule wallets.
- **Real-Time Alerting Engine**: Push notifications with automated severity stratification (Critical, High, Medium, Low).
- **Incident Complaint Intake**: End-to-end victim reporting and automatic case dossier generation.
- **Role-Based Access Control (RBAC)**: Fine-grained access control tailored for Analysts, Officers, and Admins.

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Plotly.js / Chart.js
- **Backend**: Node.js, Express, TypeScript, PostgreSQL
- **Database**: PostgreSQL schema with relational threat indices and historical audit logs

---

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm or yarn
- PostgreSQL (optional for local mock / demo mode)

### Installation

1. Install dependencies for root, client, and server:
   ```bash
   npm run install:all
   ```

2. Start both server and client concurrently in development mode:
   ```bash
   npm run dev
   ```

- Client will run at: `http://localhost:5173`
- Server API will run at: `http://localhost:5000`

---

## License

ISC
