from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from dotenv import load_dotenv
import os
import jwt
from datetime import datetime, timedelta
import hashlib
import requests
from groq import Groq
from database import (
    conn, cursor,
    create_user, get_user_by_username,
    get_user_profile, get_progress, get_all_progress,
    get_chat_history, save_chat_message, clear_chat_history,
    get_feedback_summary
)
from memory import save_user_memory
from agent import ai_agent

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", "http://127.0.0.1:5173",
        "http://localhost:5174", "http://127.0.0.1:5174",
        "http://localhost:5175", "http://127.0.0.1:5175"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------------------
# AUTHENTICATION
# ------------------------------

SECRET_KEY = os.getenv("JWT_SECRET", "supersecretkey")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7 # 1 week

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

def get_password_hash(password):
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(plain_password, hashed_password):
    return get_password_hash(plain_password) == hashed_password


def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=60)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
        return int(user_id)
    except jwt.PyJWTError:
        raise credentials_exception

# ------------------------------
# AUTH ENDPOINTS
# ------------------------------

class UserCreate(BaseModel):
    username: str
    password: str

@app.post("/signup")
def signup(user: UserCreate):
    hashed_pwd = get_password_hash(user.password)
    user_id = create_user(user.username, hashed_pwd)
    if not user_id:
        raise HTTPException(status_code=400, detail="Username already exists")
    token = create_access_token(data={"sub": str(user_id)})
    return {"access_token": token, "token_type": "bearer", "user_id": user_id}

@app.post("/login")
def login(user: UserCreate):
    db_user = get_user_by_username(user.username)
    if not db_user or not verify_password(user.password, db_user[2]):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    token = create_access_token(data={"sub": str(db_user[0])})
    return {"access_token": token, "token_type": "bearer", "user_id": db_user[0]}

# ------------------------------
# SHARED AI SERVICE
# ------------------------------
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def generate_ai_response(prompt: str):
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7
    )
    return response.choices[0].message.content

# ------------------------------
# USER PROFILE
# ------------------------------

class UserProfileData(BaseModel):
    age: int
    gender: str
    height: int
    weight: int
    goal: str
    diet: str
    activity_level: str
    equipment: str
    workouts_per_week: int
    preferred_duration: int
    injuries: str = ""

@app.post("/save-profile")
def save_profile(profile: UserProfileData, user_id: int = Depends(get_current_user)):
    cursor.execute(
        """INSERT INTO user_profile 
        (user_id, age, gender, height, weight, goal, diet, activity_level, equipment, workouts_per_week, preferred_duration, injuries) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (user_id, profile.age, profile.gender, profile.height, profile.weight, profile.goal, profile.diet,
         profile.activity_level, profile.equipment, profile.workouts_per_week, profile.preferred_duration, profile.injuries)
    )
    conn.commit()

    return {"message": "Profile saved successfully"}

@app.get("/get-profile")
def fetch_profile(user_id: int = Depends(get_current_user)):
    profile = get_user_profile(user_id)
    if not profile:
        return {"error": "No profile found"}
    return {
        "age": profile[0], "gender": profile[1], "height": profile[2], "weight": profile[3],
        "goal": profile[4], "diet": profile[5], "activity_level": profile[6], "equipment": profile[7],
        "workouts_per_week": profile[8], "preferred_duration": profile[9], "injuries": profile[10],
        "current_streak": profile[11], "highest_streak": profile[12]
    }

# ------------------------------
# WORKOUT GENERATOR
# ------------------------------

class WorkoutRequest(BaseModel):
    location: str
    time: str

@app.post("/generate-workout")
def generate_workout(data: WorkoutRequest, user_id: int = Depends(get_current_user)):
    profile = get_user_profile(user_id)
    if profile is None:
        return {"error": "Please provide your profile details first."}

    progress = get_progress(user_id)
    feedback = get_feedback_summary(user_id)

    prompt = f"""
Create a personalized 3 day workout plan.

User profile:
Age: {profile[0]}, Gender: {profile[1]}, Height: {profile[2]}cm, Weight: {profile[3]}kg, Goal: {profile[4]}, Diet preference: {profile[5]},
Activity level: {profile[6]}, Equipment available: {profile[7]}, Workouts/week: {profile[8]},
Preferred duration: {profile[9]} mins, Injuries/Conditions: {profile[10]}

Workout location: {data.location}
Available time: {data.time}

Recent progress history:
{progress}

Recent user feedback on past plans:
{feedback}

IMPORTANT INSTRUCTION: 
You must output ONLY valid JSON. Do not use markdown blocks, do not include any other text before or after the JSON.
The JSON must follow this exact structure:
{{
  "plan_type": "workout",
  "days": [
    {{
      "day": "Day 1",
      "focus": "Muscle Group or Goal",
      "exercises": [
        {{ "name": "Pushups", "sets": 3, "reps": "10", "rest": "60s" }}
      ]
    }}
  ],
  "follow_up": "Would you like me to generate a nutrition plan or give direct links to the workouts on YouTube?"
}}
"""

    response_text = generate_ai_response(prompt)
    
    # Clean possible markdown wrap from the LLM just in case
    if response_text.startswith("```json"):
        response_text = response_text.replace("```json", "").replace("```", "").strip()
        
    save_chat_message(user_id, "user", f"Generate a workout for {data.location} ({data.time})")
    save_chat_message(user_id, "assistant", "I have generated your structured workout plan below:")
    return {"workout_plan": response_text}

# ------------------------------
# MEAL PLAN
# ------------------------------

class MealRequest(BaseModel):
    allergies: str

@app.post("/generate-meal-plan")
def generate_meal_plan(data: MealRequest, user_id: int = Depends(get_current_user)):
    profile = get_user_profile(user_id)
    if profile is None:
        return {"error": "Please provide your profile details first."}

    feedback = get_feedback_summary(user_id)

    prompt = f"""
Create a personalized healthy daily meal plan with calorie targets and macros.

User profile:
Weight: {profile[3]}kg, Goal: {profile[4]}, Diet preference: {profile[5]}, 
Activity level: {profile[6]}, Injuries/Conditions: {profile[10]}

Allergies: {data.allergies}

Recent feedback on past meal plans:
{feedback}

IMPORTANT INSTRUCTION: 
You must output ONLY valid JSON. Do not use markdown blocks, do not include any other text before or after the JSON.
The JSON must follow this exact structure:
{{
  "plan_type": "meal",
  "daily_macro_targets": {{ "calories": 2500, "protein": 180, "carbs": 250, "fats": 75 }},
  "meals": [
    {{
      "name": "Breakfast",
      "ingredients": "3 Eggs, 2 slices whole wheat toast",
      "calories": 450,
      "protein": 25,
      "carbs": 30,
      "fats": 20
    }}
  ],
  "follow_up": "Would you like me to adjust any of these meals or generate a workout plan?"
}}
"""

    response_text = generate_ai_response(prompt)
    if response_text.startswith("```json"):
        response_text = response_text.replace("```json", "").replace("```", "").strip()

    save_chat_message(user_id, "user", f"Generate a meal plan. Allergies: {data.allergies}")
    save_chat_message(user_id, "assistant", "I have generated your structured meal plan below:")
    return {"meal_plan": response_text}

# ------------------------------
# CONVERSATIONAL AI COACH
# ------------------------------

class CoachRequest(BaseModel):
    question: str

@app.post("/ai-coach")
def ai_coach(data: CoachRequest, user_id: int = Depends(get_current_user)):
    profile = get_user_profile(user_id)
    history = get_chat_history(user_id, limit=10)

    messages = []
    
    # Check if this is the very first message from the user
    if len(history) == 0:
        if profile is None:
            # First interaction and no profile: explicitly greet and ask
            system_prompt = """You are AroMi, a professional AI fitness and wellness coach.
            The user has just logged in for the first time.
            You MUST start your response exactly with "Hey, welcome to Aromi AI adaptive health and wellness" and then ask them for the details required for workout planning (age, weight, goal, fitness level, etc.). Keep it polite and professional. Do not generate a workout until you have this info."""
        else:
            system_prompt = """You are AroMi, a professional AI fitness and wellness coach.
            You MUST start your response exactly with "Hey, welcome back to Aromi AI adaptive health and wellness". Provide engaging, personalized, and adaptive advice."""
    else:
        # Ongoing conversation
        profile_context = ""
        if profile:
             profile_context = f"User is {profile[0]}yo, {profile[3]}kg, goal: {profile[4]}, activity level: {profile[6]}."
        
        system_prompt = f"""You are AroMi, a professional AI fitness and wellness coach. 
        Remember previous messages in this conversation and give personalized, consistent advice. 
        Be encouraging, specific, and adaptive. {profile_context}"""

    for role, message in history:
        messages.append({"role": role, "content": message})

    messages.append({"role": "user", "content": data.question})
    save_chat_message(user_id, "user", data.question)

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "system", "content": system_prompt}] + messages,
        temperature=0.7
    )

    answer = response.choices[0].message.content
    save_chat_message(user_id, "assistant", answer)

    return {"answer": answer}

@app.get("/chat-history")
def fetch_chat_history(user_id: int = Depends(get_current_user)):
    history = get_chat_history(user_id, limit=50)
    return {"history": [{"role": role, "content": msg} for role, msg in history]}

@app.post("/clear-chat")
def clear_chat(user_id: int = Depends(get_current_user)):
    clear_chat_history(user_id)
    return {"message": "Chat history cleared"}

# ------------------------------
# EXERCISE VIDEO
# ------------------------------

class ExerciseRequest(BaseModel):
    exercise: str

@app.post("/exercise-video")
def exercise_video(data: ExerciseRequest, user_id: int = Depends(get_current_user)):
    youtube_api_key = os.getenv("YOUTUBE_API_KEY")
    query = data.exercise.replace(' ', '+')
    
    videos = []
    
    if youtube_api_key:
        try:
            url = f"https://www.googleapis.com/youtube/v3/search?part=snippet&q={query}+exercise+form+tutorial&type=video&key={youtube_api_key}&maxResults=2"
            res = requests.get(url)
            if res.status_code == 200:
                items = res.json().get("items", [])
                for item in items:
                    videos.append({
                        "title": item["snippet"]["title"].replace("&quot;", '"').replace("&#39;", "'"),
                        "thumbnail": item["snippet"]["thumbnails"]["medium"]["url"],
                        "url": f"https://www.youtube.com/watch?v={item['id']['videoId']}",
                        "duration": "Watch"
                    })
        except Exception as e:
            print(f"YouTube API Error: {e}")
            
    if not videos:
        videos.append({
            "title": f"Best {data.exercise} Form & Tutorial",
            "thumbnail": "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=600&q=80",
            "url": f"https://www.youtube.com/results?search_query={query}+form+tutorial",
            "duration": "Search"
        })

    import json
    response_json = {
        "plan_type": "video",
        "videos": videos,
        "follow_up": "Need any substitutions or modifications for this exercise?"
    }
    
    save_chat_message(user_id, "user", f"Show me how to do {data.exercise}")
    save_chat_message(user_id, "assistant", json.dumps(response_json))
    
    return {"answer": json.dumps(response_json)}

# ------------------------------
# FEEDBACK
# ------------------------------

class FeedbackRequest(BaseModel):
    plan_type: str
    rating: str
    notes: str = ""

@app.post("/save-feedback")
def save_feedback(data: FeedbackRequest, user_id: int = Depends(get_current_user)):
    cursor.execute(
        "INSERT INTO feedback (user_id, plan_type, rating, notes) VALUES (?, ?, ?, ?)",
        (user_id, data.plan_type, data.rating, data.notes)
    )
    conn.commit()
    return {"message": "Feedback saved. Your next plan will be adapted!"}

# ------------------------------
# PROGRESS TRACKING
# ------------------------------

class ProgressRequest(BaseModel):
    date: str
    weight: int
    workout_done: str
    notes: str

@app.post("/save-progress")
def save_progress(data: ProgressRequest, user_id: int = Depends(get_current_user)):
    cursor.execute(
        "INSERT INTO progress (user_id, date, weight, workout_done, notes) VALUES (?, ?, ?, ?, ?)",
        (user_id, data.date, data.weight, data.workout_done, data.notes)
    )
    conn.commit()
    return {"message": "Progress saved successfully"}


@app.get("/get-progress")
def fetch_progress_endpoint(user_id: int = Depends(get_current_user)):
    rows = get_all_progress(user_id)
    result = []
    for row in rows:
        result.append({
            "date": row[0],
            "weight": row[1],
            "workout_done": row[2],
            "notes": row[3]
        })
    return {"progress": result}

# ------------------------------
# AI AGENT ROUTER
# ------------------------------

class AgentRequest(BaseModel):
    user_input: str

@app.post("/agent")
def agent_router(data: AgentRequest, user_id: int = Depends(get_current_user)):
    # Simple semantic router
    decision = ai_agent(data.user_input, user_id)

    if "workout" in decision:
        return generate_workout(WorkoutRequest(location="home", time="45 minutes"), user_id=user_id)
    elif "meal" in decision:
        return generate_meal_plan(MealRequest(allergies="none"), user_id=user_id)
    elif "video" in decision:
        return exercise_video(ExerciseRequest(exercise=data.user_input), user_id=user_id)
    else:
        return ai_coach(CoachRequest(question=data.user_input), user_id=user_id)