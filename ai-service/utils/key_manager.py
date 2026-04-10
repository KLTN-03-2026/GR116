import google.generativeai as genai
import os
import random

API_KEYS = os.getenv("GEMINI_API_KEYS", "").split(",")

def get_gemini_key():
    """Returns a random API key from the pool to mitigate rate limits."""
    if not API_KEYS or API_KEYS[0] == "":
        return os.getenv("GEMINI_API_KEY")
    return random.choice(API_KEYS)

def configure_genai():
    key = get_gemini_key()
    genai.configure(api_key=key)
    return key
