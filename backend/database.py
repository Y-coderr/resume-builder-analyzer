from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL", "mongodb+srv://root:root@cluster0.emhqnst.mongodb.net/?appName=Cluster0")
client = AsyncIOMotorClient(MONGO_URL)

database = client.resume_builder_db

# Collections
users_collection = database.get_collection("users")
jobs_collection = database.get_collection("jobs")
applications_collection = database.get_collection("applications")
