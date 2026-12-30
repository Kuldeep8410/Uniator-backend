# Uniator Backend

REST API for Uniator, a campus management platform for students, teachers and administrators.

[Live app](https://frontend-uniator.vercel.app) · [Frontend repository](https://github.com/Kuldeep8410/Frontend-Uniator)

## Features

- Sign-up and login for students and teachers, with OTP email verification and Google login
- Class creation and attendance marking, with location settings
- QR-based campus entry and exit records
- Community posts with images, likes, dislikes and comments

## Tech stack

- **Server:** Node.js, Express
- **Database:** MongoDB with Mongoose, Redis
- **Authentication:** JWT, bcrypt
- **Media and email:** Cloudinary, Nodemailer

## Run locally

You need Node.js, MongoDB, Redis and a Cloudinary account.

```bash
git clone https://github.com/Kuldeep8410/Uniator-backend.git
cd Uniator-backend
npm install
```

Create a `.env` file in the project root:

```env
PORT=3000
MONGO_URL=
REDIS_URL=
JWT_SECRETE=
CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
MAIL_HOST=
MAIL_USER=
MAIL_PASS=
```

`JWT_SECRETE` is spelled this way in the code. Start the server with:

```bash
npm run dev
```

To call the API from a local frontend, add its address to the CORS `origin` list in `index.js`.

## Project structure

```text
Configs/       Database and Cloudinary setup
Controllers/   Request handlers for students, teachers, administrators and community
Middlewares/   Sign-up and login checks
Models/        Mongoose schemas
Routes/        GET, POST and PUT routes
index.js       App entry point
```
