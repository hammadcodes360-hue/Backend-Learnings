# Day 04 - File Upload with Multer & MongoDB CRUD

## Project Setup
`ash
npm install
npm run dev
`

## MongoDB
Update server.js with your MongoDB URI:
`js
const MONGODB_URI = "mongodb://localhost:27017/fileUploadDB";
`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/users | Create user with profile image |
| GET | /api/users | Get all users |
| GET | /api/users/:id | Get single user |
| PUT | /api/users/:id | Update user + replace image |
| DELETE | /api/users/:id | Delete user + remove image |

## Packages Used
- express
- mongoose
- multer
- nodemon (dev)
