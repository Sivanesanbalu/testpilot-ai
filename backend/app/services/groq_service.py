import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)

def generate_test_cases(fields):

    prompt = f"""
You are a Senior QA Engineer.

Analyze these input fields:

{fields}

1. Identify form type.
2. Generate test cases.
3. Generate edge cases.
4. Generate security test cases.

Return clean text.
"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return response.choices[0].message.content

