# Smart Real-Time Monitoring & Inspection System

A full-stack industrial monitoring and inspection application built using the MERN stack. It helps monitor factory machines, track sensor readings, manage alerts, and record inspections through a centralized dashboard.

## 🚀 Live Demo

- **Frontend:** https://smart-monitoring-frontend.vercel.app
- **Backend API:** https://smart-monitoring-mern.onrender.com
- **GitHub Repository:** https://github.com/GowthamR-2007/Smart-Monitoring-MERN

## ✨ Features

- **Dashboard:** View machine statistics, sensor readings, active alerts, and inspection summaries.
- **Machine Management:** Add and monitor factory machines.
- **Sensor Monitoring:** Record and view temperature, pressure, and vibration readings.
- **Real-Time Updates:** Receive live updates using Socket.IO.
- **Alert Management:** Generate, monitor, and resolve critical alerts.
- **Inspection Management:** Store and review machine inspection records.
- **Authentication:** User registration and login with JWT authentication.
- **Analytics:** Visualize sensor data using charts.
- **Machine-wise Filtering:** Filter sensor analytics by machine.

## 🛠️ Technologies Used

**Frontend**
- React.js
- Vite
- React Router
- Axios
- Chart.js
- Socket.IO Client
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- Socket.IO
- JWT Authentication
- Bcrypt.js

**Deployment**
- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Database
- Git & GitHub – Version Control

## 📁 Project Structure

```text
Smart-Monitoring-MERN/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── sockets/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── .gitignore
```

## ⚙️ Local Installation

### 1. Clone the Repository

```bash
git clone https://github.com/GowthamR-2007/Smart-Monitoring-MERN.git
cd Smart-Monitoring-MERN
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend environment variables in `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

### 4. Open the Application

```text
http://localhost:5173
```

## 🔐 Security

- Environment variables are used for sensitive configuration.
- Passwords are hashed using Bcrypt.
- JWT is used for authentication.
- Do not commit `.env` files or expose database credentials.

## 📌 Project Purpose

The goal of this project is to provide a centralized industrial monitoring platform that helps users track machine conditions, monitor sensor readings, manage alerts, and maintain inspection records efficiently.

## 👨‍💻 Author

**Gowtham R-2007**

GitHub: https://github.com/GowthamR-2007

---

⭐ If you find this project useful, consider giving it a star!
