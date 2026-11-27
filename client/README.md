
# CampusConnect

CampusConnect is a full-stack web application designed to help university students connect, share knowledge, explore study resources, and stay updated with campus events.

## Features

- Student Signup and Login
- Secure Authentication using JWT
- Student Profile Management
- Create, Edit and Delete Community Posts
- Like Community Posts
- Create and Explore Campus Events
- Register for Events
- Study Resources
- MongoDB Database Integration
- Responsive Dashboard

## Technology Stack

### Frontend
- React.js
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

## Project Structure

- client - Frontend application
- server - Backend API
- README.md - Project documentation

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
npm run dev
```

### 3. Install Backend Dependencies

Open another terminal:

```bash
cd server
npm install
node server.js
```

## Environment Variables

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Do not upload your actual `.env` file or database credentials to GitHub.

## Author

CampusConnect - Full Stack Development Project
