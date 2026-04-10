from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from services.vector_db import get_collection, add_to_collection
import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "models/gemini-embedding-2-preview")

from utils.key_manager import configure_genai

router = APIRouter()

class IngestRequest(BaseModel):
    id: str
    text: str
    metadata: dict
    collection_name: str = "freelancer_matches"

# Setup Google Gemini for embeddings
configure_genai()

@router.post("/ingest")
async def ingest_item(request: IngestRequest):
    try:
        # Generate embedding using Gemini
        result = genai.embed_content(
            model=f"models/{EMBEDDING_MODEL}",
            content=request.text,
            task_type="retrieval_document"
        )
        embedding = result['embedding']

        # Add to ChromaDB
        collection = get_collection(request.collection_name)
        add_to_collection(
            collection,
            ids=[request.id],
            embeddings=[embedding],
            metadatas=[request.metadata],
            documents=[request.text]
        )

        return {"status": "success", "message": f"Item {request.id} ingested successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
