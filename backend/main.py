from dotenv import load_dotenv
load_dotenv()
from database import get_progress
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services.ai_service import generate_ai_response
from agent import ai_agent
from memory import save_user_memory

app = FastAPI()

# Allow frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------------------
# ROOT
# ------------------------------

@app.get("/")
def home():
    return {"message": "AroMi AI Backend Running"}

# ------------------------------
# USER PROFILE
# ------------------------------

class UserProfile(BaseModel):
    age: int
    weight: int
    goal: str
    diet: str
    fitness_level: str

user_profile = {}

@app.post("/save-profile")
def save_profile(profile: UserProfile):

    global user_profile
    user_profile = profile.dict()

    save_user_memory(
        profile.goal,
        profile.diet,
        str(profile.weight),
        profile.fitness_level
    )

    return {
        "message": "Profile saved successfully",
        "profile": user_profile
    }

# ------------------------------
# WORKOUT GENERATOR
# ------------------------------

class WorkoutRequest(BaseModel):
    age: int
    goal: str
    location: str
    time: str

@app.post("/generate-workout")
def generate_workout(data: WorkoutRequest):

    progress = get_progress()

    print("Progress history:", progress)

    prompt = f"""
    Create an adaptive 3 day workout plan.

    User information:
    Age: {data.age}
    Goal: {data.goal}
    Workout location: {data.location}
    Available time: {data.time}

    Recent progress history:
    {progress}

    Adjust the workout intensity based on progress.
    """

    workout_plan = generate_ai_response(prompt)

    return {"workout_plan": workout_plan}

# ------------------------------
# MEAL PLAN
# ------------------------------

class MealRequest(BaseModel):
    goal: str
    diet_type: str
    allergies: str

@app.post("/generate-meal-plan")
def generate_meal_plan(data: MealRequest):

    prompt = f"""
    Create a healthy daily meal plan.

    Goal: {data.goal}
    Diet type: {data.diet_type}
    Allergies: {data.allergies}

    Include breakfast, lunch, dinner and snacks.
    """

    meal_plan = generate_ai_response(prompt)

    return {"meal_plan": meal_plan}

# ------------------------------
# AI FITNESS COACH
# ------------------------------

class CoachRequest(BaseModel):
    question: str

@app.post("/ai-coach")
def ai_coach(data: CoachRequest):

    prompt = f"""
    You are a professional fitness coach.

    Answer the following user question with helpful fitness advice:

    {data.question}
    """

    answer = generate_ai_response(prompt)

    return {"answer": answer}

# ------------------------------
# EXERCISE VIDEO
# ------------------------------

class ExerciseRequest(BaseModel):
    exercise: str

@app.post("/exercise-video")
def exercise_video(data: ExerciseRequest):

    prompt = f"""
    Suggest a YouTube search phrase to learn the exercise: {data.exercise}.
    Return only the phrase.
    """

    response = generate_ai_response(prompt)

    clean_query = response.replace('"', '').strip()

    youtube_url = f"https://www.youtube.com/results?search_query={clean_query.replace(' ', '+')}"

    return {
        "exercise": data.exercise,
        "youtube_search": youtube_url
    }

# ------------------------------
# AI AGENT ROUTER
# ------------------------------

class AgentRequest(BaseModel):
    user_input: str

@app.post("/agent")
def agent_router(data: AgentRequest):

    decision = ai_agent(data.user_input)

    if decision == "workout":

        request = WorkoutRequest(
            age=22,
            goal="fitness",
            location="home",
            time="45 minutes"
        )

        return generate_workout(request)

    elif decision == "meal":

        request = MealRequest(
            goal="weight loss",
            diet_type="vegetarian",
            allergies="none"
        )

        return generate_meal_plan(request)

    elif decision == "video":

        request = ExerciseRequest(
            exercise=data.user_input
        )

        return exercise_video(request)

    else:

        request = CoachRequest(
            question=data.user_input
        )

        return ai_coach(request)

class ProgressRequest(BaseModel):
    date: str
    weight: int
    workout_done: str
    notes: str

from database import cursor, conn

@app.post("/save-progress")
def save_progress(data: ProgressRequest):

    cursor.execute(
        "INSERT INTO progress (date, weight, workout_done, notes) VALUES (?, ?, ?, ?)",
        (data.date, data.weight, data.workout_done, data.notes)
    )

    conn.commit()

    return {"message": "Progress saved successfully"}