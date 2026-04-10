import os
os.environ['OPENBLAS_NUM_THREADS'] = '1'
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import ingest, query, generation
import uvicorn
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AI Matching Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ingest.router, prefix="/api/v1")
app.include_router(query.router, prefix="/api/v1")
app.include_router(generation.router, prefix="/api/v1")

@app.get("/")
def read_root():
    return {"message": "AI Microservice is up and running"}

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8001))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
