"""Quick test to find which Groq model supports chat completions with JSON mode."""
from dotenv import load_dotenv
load_dotenv()
import os
from groq import Groq

c = Groq(api_key=os.environ["GROQ_API_KEY"])

candidates = [
    "qwen/qwen3.6-27b",
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
    "allam-2-7b",
]

for model_id in candidates:
    try:
        r = c.chat.completions.create(
            model=model_id,
            messages=[{"role": "user", "content": 'Respond with ONLY JSON: {"greeting": "hello"}'}],
            temperature=0.1,
            response_format={"type": "json_object"},
            max_tokens=50,
        )
        print(f"OK  {model_id}: {r.choices[0].message.content}")
    except Exception as e:
        print(f"FAIL {model_id}: {e}")
