# ============================================================
# main.py — FastAPI Application Entry Point
# ============================================================

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from config import settings
from database import init_db
from services.mongo_service import init_mongo_indexes
from utils.logger import logger, setup_logger

# Initialize structured logger
setup_logger(log_level=settings.log_level, log_file=settings.log_file)

# Import all routers
from routes.plant_routes import router as plant_router
from routes.weather_routes import router as weather_router
from routes.advisory_routes import router as advisory_router
from routes.analytics_routes import router as analytics_router
from routes.chatbot_routes import router as chatbot_router
from routes.auth_routes import router as auth_router


# ============================================================
# Application Lifespan (startup / shutdown hooks)
# ============================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Async context manager for FastAPI lifespan events.
    - Startup: Initialize database tables, pre-warm ML models
    - Shutdown: Cleanup resources
    """
    # --- STARTUP ---
    logger.info("🌱 Plant Advisory System starting up...")

    # Create SQLite tables
    await init_db()
    logger.info("✅ Database initialized.")

    # Initialize MongoDB user indexes
    await init_mongo_indexes()
    logger.info("✅ MongoDB indexes initialized.")

    # Ensure required directories exist
    os.makedirs("logs", exist_ok=True)
    os.makedirs(settings.model_dir, exist_ok=True)

    # Keep startup fast; ML models load on demand.
    logger.info("ML models will load on demand.")

    logger.info(f"🚀 Server running at http://{settings.app_host}:{settings.app_port}")

    yield  # Application runs here

    # --- SHUTDOWN ---
    logger.info("👋 Plant Advisory System shutting down...")


# ============================================================
# Create FastAPI App
# ============================================================

app = FastAPI(
    title="🌿 Plant Advisory System",
    description=(
        "AI-powered system for plant disease detection, "
        "weather-based stress prediction, and smart care advisory."
    ),
    version=settings.app_version,
    lifespan=lifespan,
    docs_url="/docs",       # Swagger UI
    redoc_url="/redoc",     # ReDoc UI
)

# ============================================================
# CORS Middleware
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],    # Restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================
# Register API Routers
# ============================================================

app.include_router(plant_router)
app.include_router(weather_router)
app.include_router(advisory_router)
app.include_router(analytics_router)
app.include_router(chatbot_router)
app.include_router(auth_router)

# ============================================================
# Health Check Endpoint
# ============================================================

@app.get("/api/health", tags=["System"])
async def health_check():
    """System health check — confirm the API is running."""
    return {
        "status": "healthy",
        "version": settings.app_version,
        "app": settings.app_name,
        "weather_api_configured": bool(settings.openweather_api_key),
    }


# ============================================================
# Serve Frontend Static Files
# ============================================================

# ============================================================
# Serve Frontend Static Files
# ============================================================

# Use absolute path for the frontend dist directory
current_dir = os.path.dirname(os.path.abspath(__file__))
frontend_dist_dir = os.path.join(current_dir, "frontend", "dist")

if os.path.exists(frontend_dist_dir):
    logger.info(f"Serving production frontend from: {frontend_dist_dir}")
    
    # Mount assets (JS, CSS)
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist_dir, "assets")), name="assets")

    @app.get("/{path:path}", include_in_schema=False)
    async def serve_spa(path: str):
        """
        Catch-all route to serve the React SPA index.html for all frontend routes.
        This allows React Router to handle navigation.
        """
        # If the path starts with api/, let the routers handle it
        if path.startswith("api/"):
            return None # FastAPI will continue to search for other routes
            
        file_path = os.path.join(frontend_dist_dir, path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)
            
        return FileResponse(os.path.join(frontend_dist_dir, "index.html"))


# ============================================================
# Entry Point
# ============================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.app_host,
        port=settings.app_port,
        reload=settings.debug,
        log_level=settings.log_level.lower(),
    )

# Force reload to pick up updated alpha class names
