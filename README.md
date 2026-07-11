# 🌐 World Passport – Student Application Portal

A full-stack Next.js application for managing student program registrations with an admin dashboard.

## Features

- 📋 Multi-step student application form
- 📁 Document upload (Aadhaar / Licence / Qualification proof)
- 🛡️ Admin dashboard with login authentication
- 🔍 Search, filter and update submission status
- 📦 MongoDB (Mongoose) database
- 📱 Fully mobile-optimised (responsive + bottom-sheet modal)

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database | MongoDB Atlas via Mongoose |
| File Storage | Local `/uploads` directory |
| Styling | Vanilla CSS (mobile-first) |

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/dilshadbvoc-ui/wpapp.git
cd wpapp
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>?appName=appwp
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the student form.  
Open [http://localhost:3000/admin](http://localhost:3000/admin) for the admin dashboard.

## Admin Login

Default credentials (change in production):

- **Username:** `admin`
- **Password:** `wpadmin123`

## Environment Variables

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |

> ⚠️ Never commit `.env.local` to version control.

## Project Structure

```
src/
├── app/
│   ├── page.js          # Student application form
│   ├── admin/page.js    # Admin dashboard
│   ├── api/
│   │   ├── apply/       # POST – submit application
│   │   └── submissions/ # GET / PATCH – manage submissions
│   ├── globals.css      # Global styles
│   └── layout.js        # Root layout + viewport config
├── lib/
│   ├── db.js            # Mongoose connection
│   └── models/          # Mongoose schemas
uploads/                 # Uploaded documents (gitignored)
```
