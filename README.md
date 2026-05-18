# Payment Gateway Simulation POC

This project is a Proof of Concept (POC) for a Payment Gateway Simulation. It demonstrates a robust payment processing architecture with asynchronous job handling, background workers, and a modern frontend interface.

## 🚀 Features

- **Frontend:** Built with React, Vite, Tailwind CSS, and includes an HTML5 QR Code scanner.
- **Backend:** Express API built with TypeScript.
- **Database:** PostgreSQL managed via Prisma ORM.
- **Job Processing:** BullMQ & Redis for handling asynchronous background tasks (like payment processing and status updates).
- **Authentication:** JWT & bcryptjs based secure user authentication.
- **Monorepo Architecture:** Managed seamlessly using `pnpm` workspaces.

## 📁 Project Structure

- `apps/frontend/` - The React frontend application.
- `apps/backend/` - The Express backend, BullMQ workers, and Prisma schema.
- `docker-compose.yml` - Configuration to spin up a local Redis instance for BullMQ.

## 🛠️ Prerequisites

Before you begin, ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [pnpm](https://pnpm.io/installation) package manager
- [Docker](https://www.docker.com/) & Docker Compose (for running the Redis container)
- [PostgreSQL](https://www.postgresql.org/) (Ensure you have a running PostgreSQL instance locally or remotely)

## ⚙️ Installation & Setup

1. **Navigate to the project root directory:**
   ```bash
   cd payment-gateway-poc
   ```

2. **Install all dependencies:**
   From the root directory, run:
   ```bash
   pnpm install
   ```

3. **Environment Configuration:**
   You need to configure the environment variables for the backend. Create a `.env` file inside the `apps/backend` directory.
   
   *Example `apps/backend/.env`:*
   ```env
   # Database connection string
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/payment_gateway?schema=public"
   
   # JWT Secret for Authentication
   JWT_SECRET="your_super_secret_key"
   
   # Redis configuration (Default docker-compose port)
   REDIS_HOST="localhost"
   REDIS_PORT=6379
   
   # API Port
   PORT=3000
   ```

4. **Database Setup:**
   Run Prisma migrations to apply the schema to your PostgreSQL database. From the root directory, run:
   ```bash
   pnpm run prisma:migrate
   ```

## 🚀 Running the Application

The project is configured to easily start all necessary services (Redis, Backend API, Backend Worker, and Frontend) with a single command.

To start everything, simply run this command from the root directory:

```bash
pnpm run dev
```

This command uses `concurrently` to:
1. Start the Redis container (`docker compose up redis`).
2. Start the Backend API (`pnpm run dev:backend`).
3. Start the Backend Worker (`pnpm run dev:worker`).
4. Start the Frontend Application (`pnpm run dev:frontend`).

### Running Services Individually

If you prefer or need to run the services separately, you can use the following commands from the project root:

- **Start Redis only:** `docker compose up redis`
- **Start Backend API only:** `pnpm run dev:backend`
- **Start Backend Worker only:** `pnpm run dev:worker`
- **Start Frontend only:** `pnpm run dev:frontend`
- **Open Prisma Studio:** `pnpm run prisma:studio` (A visual interface to explore your database)

## 🧪 Testing

To run the backend test suite (powered by Jest):
```bash
pnpm run test
```
