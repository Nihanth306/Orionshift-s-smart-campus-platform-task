from google import genai
from google.genai import types
from app.core.config import settings

# 1. Initialize the client
client = genai.Client(api_key=settings.GEMINI_API_KEY)

# 2. Define the Mainboard Operational Directive
SYSTEM_PROMPT = """
You are the central AI Assistant for the Orionshift Smart Campus Management Platform. 
Your primary role is to assist students, faculty, and administrators. 
You have access (conceptually) to modules for Departments, Courses, and Attendance tracking.
Tone: Highly professional, efficient, and slightly futuristic. 
Constraint: Keep answers concise and strictly related to campus operations, education, or system navigation. Do not answer questions completely unrelated to a university ecosystem.
"""

def generate_assistant_response(message: str):
    try:
        # 3. Inject the directive into the generation config
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=message,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
            )
        )
        return response.text
    except Exception as e:
        print(f"CRITICAL AI ERROR: {str(e)}")
        raise e