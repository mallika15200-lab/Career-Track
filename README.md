# CareerTrack – Job Application Tracking System

## 1. Project Overview

CareerTrack is a MERN stack web application designed to help students and job seekers manage and track their job applications in one place.

Users can log in, add job applications, view application details, update existing records, and delete applications.

## 2. Technology Stack

- **MongoDB** – Database
- **Express.js** – Backend framework
- **React.js** – Frontend library
- **Node.js** – Runtime environment
- **Mongoose** – MongoDB object modeling
- **JWT** – Authentication

## 3. Features

- User registration and login
- Dashboard for career overview
- Add new job applications
- View saved applications
- Update application details
- Delete applications
- MongoDB data persistence
- Responsive user interface

## 4. Project Structure

```text
CareerTrack/
│
├── CareerTrack/
│   ├── backend/
│   │   ├── routes/
│   │   ├── models/
│   │   ├── controllers/
│   │   └── server.js
│   │
│   ├── frontend/
│   │   ├── src/
│   │   ├── public/
│   │   └── package.json
│   │
│   └── package.json
│
├── .gitignore
└── README.md
```

## 5. Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB
- Git

### Clone Repository

```bash
git clone https://github.com/mallika15200-lab/Career-Track.git
cd Career-Track
```

### Backend Setup

```bash
cd CareerTrack/backend
npm install
```

Create a `.env` file using `.env.example` as a reference and configure your MongoDB connection and required environment variables.

Start the backend:

```bash
npm run dev
```

### Frontend Setup

Open another terminal:

```bash
cd CareerTrack/frontend
npm install
npm run dev
```

Open the local frontend URL shown in the terminal, usually:

`http://localhost:5173`

## 6. Testing and Verification

The following functionality was manually tested:

- User registration and login
- Adding a job application
- Viewing saved applications
- Editing application details
- Deleting an application
- Verifying saved data after refreshing
- Backend health endpoint and MongoDB connection
- Frontend production build

## 7. Development Activities

Development assistance tools were used during project setup, troubleshooting, and testing.

Activities included:

1. Project environment setup and dependency installation.
2. Backend API and MongoDB connection verification.
3. Application CRUD functionality testing.
4. Dashboard and data persistence verification.
5. Frontend production build verification.

Code0-specific activities and independently verified outcomes should be documented based on the actual actions performed during development.

## 8. Current Limitations

- Interview scheduling interface is planned for a future module.
- Additional filtering and analytics can be added in future versions.

## 9. Future Enhancements

- Interview scheduling and reminders
- Advanced application filtering
- Career progress analytics
- Email notifications
- Improved dashboard insights

## 10. GitHub Repository

[CareerTrack – GitHub Repository](https://github.com/mallika15200-lab/Career-Track)

---

**Project:** CareerTrack  
**Stack:** MongoDB, Express.js, React.js, Node.js  
**Purpose:** Job Application Management System