# MediConnect — Healthcare Management System

A full stack role-based Healthcare Management System built with React, Node.js, Express and MongoDB.

## 🌐 Live Demo
[https://mediconnect-frontend-phi.vercel.app](https://mediconnect-frontend-phi.vercel.app)

## 📌 About the Project
MediConnect connects Doctors, Patients and Pharmacists through a unified platform. Each role has its own dashboard with specific features tailored to their needs.

## 👥 User Roles

### 🩺 Doctor
- View all patients with health details
- Write and send prescriptions
- View and respond to appointment requests (Accept/Decline)

### 🧑‍⚕️ Patient
- Register and set up health profile
- Browse doctors by specialization
- Book appointments
- View current medicines and diet plan
- Track prescription and medicine preparation status live

### 💊 Pharmacist
- View incoming prescriptions from doctors
- Update medicine preparation status
- Notify patient when medicine is ready for collection

## 🔄 Complete Flow
```
Patient registers → Books appointment with doctor
        ↓
Doctor accepts appointment → Writes prescription
        ↓
Pharmacist receives prescription → Prepares medicine
        ↓
Patient sees live status → Collects medicine
```

## 🛠️ Tech Stack

### Frontend
- React.js
- React Router DOM
- Axios
- Context API
- Vite

### Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs

### Deployment
- Frontend → Vercel
- Backend → Render
- Database → MongoDB Atlas

## ✨ Features
- ✅ Real authentication with JWT tokens
- ✅ Password encryption using bcrypt
- ✅ Role based login with validation
- ✅ Protected routes
- ✅ Auto patient profile creation on register
- ✅ Real time prescription and medicine status tracking
- ✅ Appointment booking with doctor browse and filter
- ✅ Persistent login using localStorage
- ✅ Fully deployed and accessible online

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- MongoDB Atlas account

### Frontend Setup
```bash
git clone https://github.com/Abhi07jith10/mediconnect-frontend.git
cd mediconnect-frontend
npm install
npm run dev
```

### Backend Setup
```bash
git clone https://github.com/Abhi07jith10/mediconnect-backend.git
cd mediconnect-backend
npm install
npm run dev
```

### Environment Variables (Backend)
Create a `.env` file in the backend folder:
```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```

## 📁 Project Structure

### Frontend
```
src/
  ├── api/            # Axios configuration
  ├── components/     # Reusable components
  ├── context/        # Auth Context
  ├── pages/
  │   ├── doctor/     # Doctor Dashboard
  │   ├── patient/    # Patient Dashboard, Browse Doctors, Setup
  │   └── pharmacist/ # Pharmacist Dashboard
  ├── App.jsx         # Routes
  └── main.jsx        # Entry point
```

### Backend
```
mediconnect-backend/
  ├── controllers/    # Business logic
  ├── middleware/     # JWT verification
  ├── models/         # MongoDB schemas
  ├── routes/         # API endpoints
  └── server.js       # Entry point
```

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/patients | Get all patients |
| PUT | /api/patients/:id | Update patient |
| GET | /api/doctors | Get all doctors |
| POST | /api/appointments | Book appointment |
| PUT | /api/appointments/:id | Update appointment status |
| POST | /api/prescriptions | Send prescription |
| PUT | /api/prescriptions/:id/status | Update medicine status |

## 👨‍💻 Developer
**Abhijith S Sanal**
- GitHub: [@Abhi07jith10](https://github.com/Abhi07jith10)
- Email: abhijithssanal10@gmail.com
