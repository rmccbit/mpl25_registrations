# MPL 2K25 - Complete Setup Guide

## 🚀 Project Overview

This is a complete rewrite of the MPL 2K25 Team Management System with:

- **Proper User Authentication** with JWT tokens
- **MongoDB Database** with proper models and relationships
- **Google Sheets Integration** for data backup and export
- **Professional Multi-page Frontend** with modern UI
- **Role-based Access Control** (Admin, Mentor, Player)
- **Real-time Data Synchronization**

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account
- Google Cloud Platform account (for Sheets API)
- Git

## 🔧 Backend Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Configuration

Create a `.env` file in the backend directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Atlas Configuration
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/mpl2k25?retryWrites=true&w=majority

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:8000

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Google Sheets Configuration (Optional)
GOOGLE_SHEETS_ID=your-google-sheets-id
GOOGLE_CREDENTIALS_PATH=./credentials.json
GOOGLE_TOKEN_PATH=./token.json

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 3. MongoDB Atlas Setup

1. Create a MongoDB Atlas account at [mongodb.com](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Create a database user with read/write permissions
4. Whitelist your IP address (or use 0.0.0.0/0 for development)
5. Get the connection string and update `MONGO_URI` in your `.env` file

### 4. Google Sheets Setup (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google Sheets API
4. Create credentials (Service Account)
5. Download the JSON credentials file as `credentials.json`
6. Place it in the backend directory
7. Create a Google Sheet and share it with the service account email
8. Update `GOOGLE_SHEETS_ID` in your `.env` file

### 5. Start Backend Server

```bash
npm start
# or for development with auto-restart
npm run dev
```

The backend will start on `http://localhost:5000`

## 🎨 Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start Frontend Server

```bash
npm start
```

The frontend will start on `http://localhost:8000`

## 🔐 User Roles & Permissions

### Admin
- Full system access
- Can manage all teams and players
- Can manage user roles
- Can access Google Sheets integration
- Can export data

### Mentor
- Can create and manage teams
- Can add/edit/delete players
- Can view all teams and players
- Cannot manage user roles

### Player
- Can view teams and players
- Can update their own profile
- Cannot create teams or manage players

## 📊 Database Schema

### User Model
```javascript
{
  username: String (unique, required),
  email: String (unique, required),
  password: String (hashed, required),
  firstName: String (required),
  lastName: String (required),
  role: String (admin/mentor/player),
  phone: String (optional),
  rollNumber: String (optional),
  department: String (optional),
  section: String (optional),
  year: String (1-4, optional),
  isActive: Boolean (default: true),
  lastLogin: Date,
  googleSheetsId: String (optional)
}
```

### Team Model
```javascript
{
  name: String (unique, required),
  players: [PlayerSchema] (max 10),
  logo: {
    name: String,
    emoji: String,
    color: String
  },
  createdBy: ObjectId (ref: User),
  isActive: Boolean (default: true),
  googleSheetsRowId: String (optional)
}
```

### Player Schema (embedded in Team)
```javascript
{
  name: String (required),
  phone: String (optional),
  roll: String (optional),
  department: String (optional),
  section: String (optional),
  year: String (1-4, optional)
}
```

## 🔌 API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/profile` - Get current user profile
- `PUT /auth/profile` - Update user profile

### Teams
- `GET /teams` - Get all teams
- `GET /teams/:id` - Get team by ID
- `POST /teams` - Create new team (mentor/admin only)
- `PUT /teams/:id` - Update team (mentor/admin only)
- `DELETE /teams/:id` - Delete team (admin only)

### Admin
- `GET /admin/users` - Get all users (admin only)
- `PUT /admin/users/:id/role` - Update user role (admin only)
- `GET /admin/google-sheets/auth-url` - Get Google Sheets auth URL (admin only)
- `POST /admin/google-sheets/callback` - Handle Google Sheets callback (admin only)

### Health Check
- `GET /health` - Server health status

## 🎯 Features

### Dashboard
- Statistics overview (teams, players, users)
- Recent teams display
- Quick action cards
- Real-time data updates

### Teams Management
- Create/edit/delete teams
- Add/edit/remove players
- Team logo selection
- Search and filter teams
- Player capacity management (max 10 per team)

### Players Management
- View all players across teams
- Search and filter players
- Table and grid view options
- Player details modal
- Edit player information

### Profile Management
- Update personal information
- Change password
- View created teams
- Admin panel (admin only)
- Google Sheets integration (admin only)
- Data export functionality (admin only)

### Google Sheets Integration
- Automatic data synchronization
- Teams, players, and users data
- Real-time updates
- Backup and export capabilities

## 🚨 Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**
   - Check your MongoDB Atlas connection string
   - Ensure your IP is whitelisted
   - Verify your database user credentials

2. **CORS Errors**
   - Update `FRONTEND_URL` in `.env`
   - Ensure frontend is running on the correct port

3. **Authentication Issues**
   - Check JWT_SECRET is set in `.env`
   - Verify token expiration settings
   - Clear browser localStorage if needed



### Development Tips

1. **Backend Development**
   - Use `npm run dev` for auto-restart
   - Check logs in terminal for errors
   - Use `/health` endpoint to verify server status

2. **Frontend Development**
   - Use browser dev tools for debugging
   - Check console for JavaScript errors
   - Verify API calls in Network tab

3. **Database Management**
   - Use MongoDB Compass for visual database management
   - Check Atlas dashboard for connection status
   - Monitor database performance

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS protection
- Rate limiting
- Role-based access control
- Secure headers with Helmet

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers (1200px+)
- Tablets (768px - 1199px)
- Mobile phones (320px - 767px)

## 🚀 Deployment

### Backend Deployment
1. Set up production MongoDB Atlas cluster
2. Configure production environment variables
3. Deploy to platforms like Heroku, Railway, or DigitalOcean
4. Set up SSL certificates
5. Configure domain and DNS

### Frontend Deployment
1. Build static files
2. Deploy to platforms like Netlify, Vercel, or GitHub Pages
3. Configure environment variables
4. Set up custom domain



**MPL 2K25 Team Management System** - Built with ❤️ for the Ramanijan Mathematics Club
