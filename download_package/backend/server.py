from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List
import uuid
from datetime import datetime, timezone
from PIL import Image
import io
import base64
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'vehicle_analysis')]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class WhitePixelResponse(BaseModel):
    white_pixel_count: int
    total_pixels: int
    white_pixel_percentage: float

class CarAnalysisResponse(BaseModel):
    car_color: str
    recommendation: str
    details: str

class EngineAnalysisResponse(BaseModel):
    has_issues: bool
    analysis: str
    recommendations: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Car Analysis API"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# White pixel detection endpoint
@api_router.post("/analyze-slide", response_model=WhitePixelResponse)
async def analyze_slide(file: UploadFile = File(...)):
    try:
        # Read image
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes))
        
        # Convert to RGB if necessary
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Get pixel data
        pixels = list(image.getdata())
        total_pixels = len(pixels)
        
        # Count white pixels (RGB values close to white)
        white_threshold = 240
        white_pixel_count = sum(
            1 for pixel in pixels 
            if all(channel >= white_threshold for channel in pixel)
        )
        
        white_pixel_percentage = (white_pixel_count / total_pixels) * 100
        
        return WhitePixelResponse(
            white_pixel_count=white_pixel_count,
            total_pixels=total_pixels,
            white_pixel_percentage=round(white_pixel_percentage, 2)
        )
    except Exception as e:
        logger.error(f"Error analyzing slide: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

# Car color and wash analysis endpoint
@api_router.post("/analyze-car", response_model=CarAnalysisResponse)
async def analyze_car(file: UploadFile = File(...)):
    try:
        # Read image
        image_bytes = await file.read()
        
        # Convert to base64
        base64_image = base64.b64encode(image_bytes).decode('utf-8')
        
        # Initialize LLM Chat with GPT-4 Vision
        chat = LlmChat(
            api_key=os.environ.get('EMERGENT_LLM_KEY'),
            session_id=str(uuid.uuid4()),
            system_message="You are an expert car analyst specializing in vehicle color identification and maintenance recommendations."
        ).with_model("openai", "gpt-4o")
        
        # Create image content
        image_content = ImageContent(image_base64=base64_image)
        
        # Create user message
        user_message = UserMessage(
            text="Analyze this car image and provide: 1) The car's color (be specific), 2) Whether it needs washing or repainting based on visible condition, 3) Brief details about the car's appearance. Format your response as: COLOR: [color name] | RECOMMENDATION: [Wash/Repaint/Good Condition] | DETAILS: [brief description]",
            file_contents=[image_content]
        )
        
        # Get response
        response = await chat.send_message(user_message)
        
        # Parse response
        parts = response.split('|')
        car_color = "Unknown"
        recommendation = "Unable to determine"
        details = response
        
        if len(parts) >= 3:
            car_color = parts[0].replace('COLOR:', '').strip()
            recommendation = parts[1].replace('RECOMMENDATION:', '').strip()
            details = parts[2].replace('DETAILS:', '').strip()
        
        return CarAnalysisResponse(
            car_color=car_color,
            recommendation=recommendation,
            details=details
        )
    except Exception as e:
        logger.error(f"Error analyzing car: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing car image: {str(e)}")

# Engine analysis endpoint
@api_router.post("/analyze-engine", response_model=EngineAnalysisResponse)
async def analyze_engine(file: UploadFile = File(...)):
    try:
        # Read image
        image_bytes = await file.read()
        
        # Convert to base64
        base64_image = base64.b64encode(image_bytes).decode('utf-8')
        
        # Initialize LLM Chat with GPT-4 Vision
        chat = LlmChat(
            api_key=os.environ.get('EMERGENT_LLM_KEY'),
            session_id=str(uuid.uuid4()),
            system_message="You are an expert automotive mechanic specializing in engine diagnostics from visual inspection."
        ).with_model("openai", "gpt-4o")
        
        # Create image content
        image_content = ImageContent(image_base64=base64_image)
        
        # Create user message
        user_message = UserMessage(
            text="Analyze this engine image and identify any visible issues, problems, or abnormalities. Look for leaks, cracks, corrosion, loose parts, or any signs of wear. Format your response as: HAS_ISSUES: [Yes/No] | ANALYSIS: [detailed findings] | RECOMMENDATIONS: [what should be done]",
            file_contents=[image_content]
        )
        
        # Get response
        response = await chat.send_message(user_message)
        
        # Parse response
        parts = response.split('|')
        has_issues = False
        analysis = response
        recommendations = "No specific recommendations"
        
        if len(parts) >= 3:
            has_issues_str = parts[0].replace('HAS_ISSUES:', '').strip().lower()
            has_issues = 'yes' in has_issues_str
            analysis = parts[1].replace('ANALYSIS:', '').strip()
            recommendations = parts[2].replace('RECOMMENDATIONS:', '').strip()
        
        return EngineAnalysisResponse(
            has_issues=has_issues,
            analysis=analysis,
            recommendations=recommendations
        )
    except Exception as e:
        logger.error(f"Error analyzing engine: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing engine image: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()