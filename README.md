# Tech Insights Blog Website

This is a simple full-stack blog website built using React (Vite) for the frontend and Node.js, Express, and MongoDB for the backend.

## Features

- Home page with featured, latest, and popular blogs
- Blog list page with search, category filter, and pagination
- Blog details page with table of contents, share links, and author info card
- Categories and About pages
- Admin panel to login and manage blogs, categories, and authors

## Tech Stack

- Frontend: React, React Router, Axios, Vite
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, Multer

## Project Setup

### 1. Backend

Go to the backend folder and install packages:

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder:

```env
URI=mongodb string
JWT_SECRET=your_secret_key
PORT=5000

```
## Live Demo

- **Client URL:** https://blog-website-zoho.vercel.app
- **Backend URL:** https://blog-website-tle9.onrender.com

Start the backend server:

```bash
npm run dev
```

### 2. Frontend

Open another terminal, go to the frontend folder, and install packages:

```bash
cd frontend
npm install
```

If you want to connect to your local backend, create a `.env` file in the `frontend` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Then open `http://localhost:5173` in your browser.

## Folder Structure

- `backend/` - Express server, MongoDB models, controllers, routes, and uploaded images
- `frontend/` - React pages, components, styles, and API service
