import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    GEOAPIFY_API_KEY: str = os.getenv("GEOAPIFY_API_KEY", "")
    AUTH_SECRET_KEY: str = os.getenv("AUTH_SECRET_KEY", "tripwise-dev-secret")
    GOOGLE_CLIENT_ID: str = os.getenv("GOOGLE_CLIENT_ID", "")

settings = Settings()
