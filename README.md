# BioSkillX — Local Setup

This project contains a backend (Express) and a static frontend. The backend can use MongoDB if available; otherwise it uses simple file-based storage for auth.

## Quick start (recommended with Docker)

1. Start MongoDB with Docker:

```powershell
docker volume create mongodbdata
docker run -d --name mongodb -p 27017:27017 -v mongodbdata:/data/db mongo:6.0
```

2. Start backend:

```powershell
cd backend
npm install
$env:MONGO_URI = 'mongodb://127.0.0.1:27017/bioskillx'
npm start
```

3. Serve frontend:

```powershell
cd frontend
python -m http.server 5500
# open http://localhost:5500
```

## Install MongoDB Community Server (Windows)

1. Download the MSI from: https://www.mongodb.com/try/download/community
2. Run the installer, choose "Complete" and select "Install MongoDB as a Service".
3. Start the service (PowerShell):

```powershell
Start-Service -Name MongoDB
```

4. Set `MONGO_URI` and start backend as above.

## Using MongoDB Atlas (cloud)

1. Create a free cluster at https://cloud.mongodb.com/
2. Create a database user and allow your IP in Network Access.
3. Use the connection string as `MONGO_URI` and start the backend.

## Notes
- Create a `.env` in `backend/` with values from `.env.example` for persistent local env.
- If you don't want MongoDB, the app will still run using file-based user storage located at `backend/data/users.json`.
