# ============================================================
# services/mongo_service.py — MongoDB client for user storage
# ============================================================

from motor.motor_asyncio import AsyncIOMotorClient
from config import settings

mongo_client = AsyncIOMotorClient(settings.mongo_uri)
mongodb = mongo_client[settings.mongo_db_name]
users_collection = mongodb["users"]

async def init_mongo_indexes() -> None:
    """Create MongoDB indexes used by the authentication flow."""
    await users_collection.create_index("email", unique=True)
