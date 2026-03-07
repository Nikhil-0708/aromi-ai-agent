from memory import get_user_memory
from groq import Groq
import os
from dotenv import load_dotenv


load_dotenv()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def ai_agent(user_input):

    memory = get_user_memory()

    prompt = f"""
You are an AI fitness agent.

User profile memory:
{memory}

You have these tools:

1. workout → generate a workout plan
2. meal → generate a meal plan
3. video → find exercise tutorial videos
4. coach → answer fitness questions

User request:
{user_input}

Respond ONLY with the tool name you should use.

Options:
workout
meal
video
coach
"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}]
    )

    return response.choices[0].message.content.strip().lower()