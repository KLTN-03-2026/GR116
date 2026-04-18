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
    id: str  # Original ID (e.g., Freelancer ID)
    text: str # Main content
    metadata: dict
    collection_name: str = "freelancer_matches"
    chunks: Optional[List[str]] = None # Optional sub-parts for multi-vector indexing

# Setup Google Gemini for embeddings
configure_genai()

@router.post("/ingest")
async def ingest_item(request: IngestRequest):
    try:
        collection = get_collection(request.collection_name)
        
        # 1. Main Ingestion
        main_result = genai.embed_content(
            model=f"models/{EMBEDDING_MODEL}",
            content=request.text,
            task_type="retrieval_document"
        )
        
        ids = [request.id]
        embeddings = [main_result['embedding']]
        metadatas = [{**request.metadata, "is_chunk": False, "parent_id": request.id}]
        documents = [request.text]

        # 2. Chunk Ingestion (Multi-vector)
        if request.chunks and len(request.chunks) > 0:
            for i, chunk_text in enumerate(request.chunks):
                chunk_result = genai.embed_content(
                    model=f"models/{EMBEDDING_MODEL}",
                    content=chunk_text,
                    task_type="retrieval_document"
                )
                ids.append(f"{request.id}#chunk{i}")
                embeddings.append(chunk_result['embedding'])
                metadatas.append({**request.metadata, "is_chunk": True, "parent_id": request.id, "chunk_index": i})
                documents.append(chunk_text)

        # Bulk upsert to ChromaDB
        add_to_collection(
            collection,
            ids=ids,
            embeddings=embeddings,
            metadatas=metadatas,
            documents=documents
        )

        return {
            "status": "success", 
            "message": f"Item {request.id} ingested with {len(ids)-1} additional chunks",
            "total_vectors": len(ids)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
