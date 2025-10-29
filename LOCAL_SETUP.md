# Vehicle Analysis Pro - Local Setup Guide

## Prerequisites

Before starting, ensure you have the following installed:

1. **Python 3.9+** - [Download here](https://www.python.org/downloads/)
2. **Node.js 16+** and **npm/yarn** - [Download here](https://nodejs.org/)
3. **MongoDB** - [Download here](https://www.mongodb.com/try/download/community)
   - Or use MongoDB Atlas (cloud) - [Sign up here](https://www.mongodb.com/cloud/atlas/register)

## Step 1: Clone or Download the Project

Download all project files to your local machine.

## Step 2: MongoDB Setup

### Option A: Local MongoDB
1. Install MongoDB on your machine
2. Start MongoDB service:
   - **Windows**: MongoDB should start automatically, or run `mongod` in command prompt
   - **Mac**: `brew services start mongodb-community`
   - **Linux**: `sudo systemctl start mongod`

### Option B: MongoDB Atlas (Cloud)
1. Create free account at https://www.mongodb.com/cloud/atlas/register
2. Create a cluster
3. Get your connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)

## Step 3: Backend Setup

1. **Navigate to backend folder:**
```bash
cd backend
```

2. **Create virtual environment (recommended):**
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Mac/Linux
python3 -m venv venv
source venv/bin/activate
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
pip install emergentintegrations --extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/
```

4. **Configure environment variables:**
Create a `.env` file in the `backend` folder with:

```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=vehicle_analysis
CORS_ORIGINS=http://localhost:3000
EMERGENT_LLM_KEY=sk-emergent-fC54244B0E858Bc31D
```

**Note:** If using MongoDB Atlas, replace `MONGO_URL` with your connection string.

5. **Run the backend server:**
```bash
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

Backend will be available at: `http://localhost:8001`

## Step 4: Frontend Setup

1. **Open a NEW terminal** and navigate to frontend folder:
```bash
cd frontend
```

2. **Install dependencies:**
```bash
# Using npm
npm install

# OR using yarn (recommended)
yarn install
```

3. **Configure environment variables:**
Create a `.env` file in the `frontend` folder with:

```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

4. **Run the frontend:**
```bash
# Using npm
npm start

# OR using yarn
yarn start
```

Frontend will open automatically at: `http://localhost:3000`

## Step 5: Test the Application

1. Open browser and go to `http://localhost:3000`
2. You should see the Vehicle Analysis website with sidebar
3. Try uploading images in each section:
   - **Slide Analysis**: Upload any image to detect white pixels
   - **Car Color**: Upload a car photo for color analysis
   - **Engine Check**: Upload an engine photo for diagnostics

## Project Structure

```
vehicle-analysis/
├── backend/
│   ├── server.py          # FastAPI application
│   ├── requirements.txt   # Python dependencies
│   └── .env              # Backend environment variables
│
└── frontend/
    ├── src/
    │   ├── App.js         # Main React component
    │   ├── App.css        # Styling
    │   └── components/    # UI components
    ├── package.json       # Node.js dependencies
    └── .env              # Frontend environment variables
```

## Troubleshooting

### Backend Issues

**Port 8001 already in use:**
```bash
# Change port in uvicorn command
uvicorn server:app --reload --host 0.0.0.0 --port 8002
# Update REACT_APP_BACKEND_URL in frontend/.env to http://localhost:8002
```

**MongoDB connection error:**
- Ensure MongoDB is running
- Check MONGO_URL in backend/.env is correct
- For Atlas, ensure IP is whitelisted and credentials are correct

**Import errors:**
```bash
pip install --upgrade -r requirements.txt
```

### Frontend Issues

**Port 3000 already in use:**
- The app will ask to use another port (usually 3001)
- Or kill the process using port 3000

**Module not found errors:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules
yarn install
# or
npm install
```

**Cannot connect to backend:**
- Ensure backend is running on port 8001
- Check REACT_APP_BACKEND_URL in frontend/.env
- Check CORS_ORIGINS in backend/.env includes frontend URL

## API Key Information

The application uses **EMERGENT_LLM_KEY** which is a universal key for:
- OpenAI GPT-4 Vision (car and engine analysis)
- Works out of the box with the provided key

**To use your own OpenAI key:**
1. Get API key from https://platform.openai.com/api-keys
2. Replace in backend/.env:
   ```env
   OPENAI_API_KEY=your-openai-key-here
   ```
3. Modify backend/server.py to use OpenAI SDK directly instead of emergentintegrations

## Stop the Application

1. **Stop Frontend**: Press `Ctrl+C` in the terminal running frontend
2. **Stop Backend**: Press `Ctrl+C` in the terminal running backend
3. **Stop MongoDB** (if local):
   - **Mac**: `brew services stop mongodb-community`
   - **Linux**: `sudo systemctl stop mongod`

## Need Help?

- Check logs in the terminal for error messages
- Ensure all prerequisites are installed correctly
- Verify all environment variables are set properly
- Make sure MongoDB is running before starting backend
