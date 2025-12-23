# Commune – Real-Time Chat Application

**Commune** is a modern real-time chat web application that allows users to communicate seamlessly with each other. It focuses on speed, simplicity, and real-time interaction with online/offline presence and media sharing.

## Features:
- User Authentication
  - Secure signup and login using JWT
- Real-Time Messaging
  - Instant chat powered by Socket.IO
- Online / Offline Status
  - See when users are available
- Profile Management
  - Update profile photo, name, and bio (what you do)
- Image Sharing
  - Send and receive images in chat
- Responsive UI
  - Optimized for all screen sizes

## Tech Stack

### Frontend
- React 19
- React Router DOM
- Tailwind CSS
- Axios
- Socket.IO Client
- React Hot Toast

### Backend
- Node.js & Express
- MongoDB & Mongoose
- Socket.IO
- JWT Authentication
- Cloudinary (Image Uploads)
- Bcrypt (Password Hashing)


## Installation & Setup
1. Clone the Repository
```bash
git clone https://github.com/your-username/commune.git
cd commune
```

2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start the backend server:

```bash
npm run start
```

3. Frontend Setup
```bash
cd client
npm install
npm run dev
```

## Screenshots

### Signup & Login
![signup](signup.png)
![login](login.png)
### Chat window
![chat-window](chat-window.png)
![chat-window2](chat-window2.png)
### Edit User details
![profile-edit](profile-edit.png)


## Security Highlights

* Passwords hashed using **bcrypt**
* JWT-based authentication
* Secure media uploads via Cloudinary

## License

This project is licensed under the **MIT License**.