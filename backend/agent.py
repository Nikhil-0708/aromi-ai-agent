from memory import get_user_memory
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def ai_agent(user_input, user_id):
    memory_tuple = get_user_memory(user_id)
    memory = ""
    if memory_tuple:
        memory = f"Goal: {memory_tuple[0]}, Diet: {memory_tuple[1]}, Weight: {memory_tuple[2]}, Fitness Level: {memory_tuple[3]}, Condition: {memory_tuple[4]}, Lifestyle: {memory_tuple[5]}"

    prompt = f"""
You are an AI fitness agent router.

User profile memory:
{memory}

You have these tools:
1. workout → generate a workout plan
2. meal → generate a meal plan
3. video → find exercise tutorial videos
4. coach → answer fitness questions

User request: {user_input}

Respond with ONLY one word from this list: workout, meal, video, coach
No punctuation, no explanation.
"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}]
    )

    result = response.choices[0].message.content.strip().lower()

    # Robust parsing
    if "workout" in result:
        return "workout"
    elif "meal" in result:
        return "meal"
    elif "video" in result:
        return "video"
    else:
        return "coach"