# Vehicle Analysis Pro - Complete Local Setup

AI-Powered vehicle diagnostics with white pixel detection, car color analysis, and engine issue detection.

## 📋 Prerequisites

Before starting, install:

1. **Python 3.9 or higher** - [Download](https://www.python.org/downloads/)
2. **Node.js 16 or higher** - [Download](https://nodejs.org/)
3. **MongoDB** - Choose one:
   - Local: [Download MongoDB Community](https://www.mongodb.com/try/download/community)
   - Cloud: [MongoDB Atlas Free Tier](https://www.mongodb.com/cloud/atlas/register)

## 🚀 Quick Start

### Step 1: Extract Files

Extract the downloaded ZIP file to your desired location.

### Step 2: Setup MongoDB

#### Option A: Local MongoDB
1. Install MongoDB on your machine
2. Start MongoDB:
   - **Windows**: Open Services and start "MongoDB Server"
   - **Mac**: `brew services start mongodb-community`
   - **Linux**: `sudo systemctl start mongod`
3. Verify it's running: `mongosh` (should connect without errors)

#### Option B: MongoDB Atlas (Cloud - Recommended for beginners)
1. Sign up at https://www.mongodb.com/cloud/atlas/register
2. Create a free cluster (M0)
3. Create database user (username/password)
4. Whitelist your IP (or use 0.0.0.0/0 for all)
5. Get connection string (looks like: `mongodb+srv://user:password@cluster.mongodb.net/`)

### Step 3: Backend Setup

1. **Open terminal/command prompt** and navigate to backend folder:
```bash
cd backend
```

2. **Create virtual environment** (recommended):
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Mac/Linux
python3 -m venv venv
source venv/bin/activate
```

3. **Install Python dependencies:**
```bash
pip install -r requirements.txt
pip install emergentintegrations --extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/
```

4. **Create .env file:**

Copy `.env.example` to `.env`:
```bash
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

Edit `.env` file:
```env
# For Local MongoDB:
MONGO_URL=mongodb://localhost:27017

# For MongoDB Atlas, use your connection string:
# MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/

DB_NAME=vehicle_analysis
CORS_ORIGINS=http://localhost:3000
EMERGENT_LLM_KEY=sk-emergent-fC54244B0E858Bc31D
```

5. **Start backend server:**
```bash
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8001
INFO:     Application startup complete.
```

**Keep this terminal open!**

### Step 4: Frontend Setup

1. **Open NEW terminal/command prompt** and navigate to frontend folder:
```bash
cd frontend
```

2. **Install Node.js dependencies:**
```bash
npm install
```

This will take a few minutes to download all packages.

3. **Create .env file:**

Copy `.env.example` to `.env`:
```bash
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

The default content should be:
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

4. **Start frontend:**
```bash
npm start
```

Browser will automatically open at `http://localhost:3000`

**Keep this terminal open too!**

## ✅ Testing the Application

1. **Open browser** at `http://localhost:3000`
2. You should see the Vehicle Analysis interface with sidebar
3. Test each feature:

   **Slide Analysis:**
   - Click "Slide Analysis" in sidebar
   - Upload any image
   - Click "Analyze Slide"
   - See white pixel count and percentage

   **Car Color:**
   - Click "Car Color" in sidebar  
   - Upload a car photo
   - Click "Analyze Car"
   - See color, condition, and wash/repaint recommendation

   **Engine Check:**
   - Click "Engine Check" in sidebar
   - Upload an engine photo
   - Click "Analyze Engine"
   - See if issues are detected with recommendations

## 📁 Project Structure

```
vehicle-analysis/
├── backend/
│   ├── server.py              # FastAPI application
│   ├── requirements.txt       # Python dependencies
│   ├── .env.example          # Environment template
│   └── .env                  # Your configuration (create this)
│
├── frontend/
│   ├── public/
│   │   └── index.html        # HTML template
│   ├── src/
│   │   ├── components/       # UI components
│   │   ├── App.js           # Main React component
│   │   ├── App.css          # Styling
│   │   ├── index.js         # Entry point
│   │   └── index.css        # Global styles
│   ├── package.json          # Node dependencies
│   ├── .env.example         # Environment template
│   └── .env                 # Your configuration (create this)
│
└── README.md                 # This file
```

## 🔧 Troubleshooting

### Backend Issues

**"Port 8001 is already in use":**
```bash
# Use different port
uvicorn server:app --reload --host 0.0.0.0 --port 8002

# Update frontend/.env:
# REACT_APP_BACKEND_URL=http://localhost:8002
```

**"No module named 'emergentintegrations'":**
```bash
pip install emergentintegrations --extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/
```

**"Cannot connect to MongoDB":**
- Ensure MongoDB is running: `mongosh` should connect
- Check MONGO_URL in backend/.env
- For Atlas: verify IP whitelist and credentials

**"ModuleNotFoundError: No module named 'X'":**
```bash
pip install -r requirements.txt
```

### Frontend Issues

**"Port 3000 is already in use":**
- App will ask to use port 3001 (type 'Y')
- Or kill process using port 3000

**"Module not found" errors:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**"Failed to fetch" or CORS errors:**
- Ensure backend is running on port 8001
- Check REACT_APP_BACKEND_URL in frontend/.env
- Check CORS_ORIGINS in backend/.env includes `http://localhost:3000`

**Blank page or won't load:**
- Check browser console (F12) for errors
- Ensure backend is running
- Clear browser cache and hard reload (Ctrl+Shift+R)

## 🔑 API Key Information

The app uses **EMERGENT_LLM_KEY** - a universal key that works with:
- ✅ OpenAI GPT-4 Vision (for car and engine analysis)
- ✅ Multiple AI providers
- ✅ Included and ready to use

**Note:** This is a demo key with limited credits. For production use:
1. Get your own OpenAI API key from https://platform.openai.com/
2. Replace in backend/.env: `EMERGENT_LLM_KEY=your-key-here`

## 🛑 Stopping the Application

1. Press `Ctrl+C` in frontend terminal
2. Press `Ctrl+C` in backend terminal
3. Stop MongoDB (if local):
   - **Mac**: `brew services stop mongodb-community`
   - **Linux**: `sudo systemctl stop mongod`
   - **Windows**: Stop via Services

## 📝 Next Steps

After successfully running:
- ✅ Upload test images to each section
- ✅ Verify AI analysis is working
- ✅ Customize styling in `frontend/src/App.css`
- ✅ Add more features to `backend/server.py`

## 🆘 Need More Help?

**Common fixes:**
1. Restart both backend and frontend
2. Check all environment variables are set
3. Ensure MongoDB is running
4. Verify Python and Node.js versions
5. Check firewall isn't blocking ports 8001/3000

**Still stuck?**
- Check terminal output for specific error messages
- Ensure all prerequisites are installed correctly
- Try running in a fresh terminal/command prompt

## 🎉 Success!

If you see the Vehicle Analysis website and can upload/analyze images, you're all set!

Enjoy using Vehicle Analysis Pro! 🚗✨