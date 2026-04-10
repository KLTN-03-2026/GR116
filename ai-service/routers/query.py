from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Any, Dict

import os
import json
from dotenv import load_dotenv

from services.vector_db import get_collection, query_collection
import google.generativeai as genai
from utils.key_manager import configure_genai

load_dotenv()

EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "models/gemini-embedding-2-preview")
LLM_MODEL = os.getenv("LLM_MODEL", "gemini-2.5-flash")

router = APIRouter()

class QueryRequest(BaseModel):
    text: str
    collection_name: str = "freelancers"
    top_k: int = 10

configure_genai()
model = genai.GenerativeModel(LLM_MODEL)

# Simple in-memory cache for embeddings and LLM responses
EMBEDDING_CACHE = {}
QUERY_CACHE = {}

@router.post("/query")
async def query_matches(request: QueryRequest):
    try:
        # 1. Generate/Retrieve embedding for the query
        if request.text in EMBEDDING_CACHE:
            query_embedding = EMBEDDING_CACHE[request.text]
        else:
            embed_result = genai.embed_content(
                model=f"models/{EMBEDDING_MODEL}",
                content=request.text,
                task_type="retrieval_query"
            )
            query_embedding = embed_result['embedding']
            EMBEDDING_CACHE[request.text] = query_embedding

        # 2. Query ChromaDB
        collection = get_collection(request.collection_name)
        results = query_collection(collection, [query_embedding], n_results=request.top_k)

        # 3. Use LLM to re-rank and explain
        # Check query cache
        cache_key = f"{request.text}_{request.collection_name}"
        if cache_key in QUERY_CACHE:
            return QUERY_CACHE[cache_key]

        candidates = []
        for i in range(len(results['ids'][0])):
            candidates.append({
                "id": results['ids'][0][i],
                "content": results['documents'][0][i],
                "metadata": results['metadatas'][0][i]
            })

        prompt = f"""
        Hệ thống Matching Freelancer thông minh (RAG-based).
        Yêu cầu công việc (Job Context): "{request.text}"
        
        Dưới đây là danh sách các ứng viên tiềm năng từ Vector Database:
        {json.dumps(candidates, ensure_ascii=False)}

        Nhiệm vụ của bạn:
        1. Phân tích sự phù hợp giữa kỹ năng, kinh nghiệm của ứng viên với yêu cầu công việc.
        2. Xếp hạng lại (Re-rank) danh sách theo độ ưu tiên giảm dần.
        3. Với mỗi ứng viên, hãy cung cấp các thông tin sau:
           - "id": PHẢI giữ nguyên id từ danh sách đầu vào, không thêm bất kỳ ký tự nào (ví dụ: không thêm dấu hai chấm).
           - "score": Điểm số phù hợp (0-100).
           - "suitability_level": Phân loại mức độ phù hợp (Chọn một: "Tuyệt vời", "Rất tốt", "Phù hợp", "Cần cân nhắc").
           - "explanation": Một đoạn giải thích thuyết phục (3-5 câu) bằng tiếng Việt chuyên nghiệp, tập trung vào lý do tại sao ứng viên này khớp hoặc không khớp với các yêu cầu kỹ thuật quan trọng. Nếu phù hợp, hãy chèn thêm một câu tóm tắt bằng tiếng Anh (VD: "Highly recommended for React performance optimization.").

        Định dạng trả về duy nhất là JSON array (không text thừa, không Markdown code block):
        [
          {{"id": "...", "score": 95, "suitability_level": "Tuyệt vời", "explanation": "Ứng viên có kỹ năng ... Rất phù hợp với ... (English summary)"}},
          ...
        ]
        """

        response = model.generate_content(prompt)
        clean_text = response.text.replace('```json', '').replace('```', '').strip()
        ranked_results = json.loads(clean_text)
        
        output = {"status": "success", "matches": ranked_results}
        QUERY_CACHE[cache_key] = output
        return output
    except Exception as e:
        print(f"Error in query: {e}")
        raise HTTPException(status_code=500, detail=str(e))

class SearchRequest(BaseModel):
    query: str
    collection_name: str = "jobs"
    skills: Optional[List[str]] = None
    location: Optional[str] = None
    min_budget: Optional[float] = None
    max_budget: Optional[float] = None
    experience_years: Optional[int] = None
    availability: Optional[bool] = None
    rating: Optional[float] = None
    sort_by: str = "relevance" # relevance, budget, rating
    top_k: int = 10

@router.post("/search")
async def advanced_search(request: SearchRequest):
    try:
        # 1. Generate query embedding
        embed_result = genai.embed_content(
            model=f"models/{EMBEDDING_MODEL}",
            content=request.query,
            task_type="retrieval_query"
        )
        query_embedding = embed_result['embedding']

        # 2. Build metadata filter
        where: Dict[str, Any] = {}
        filters = []
        
        if request.location:
            filters.append({"location": {"$eq": request.location}})
        if request.min_budget is not None:
            filters.append({"budget": {"$gte": request.min_budget}})
        if request.max_budget is not None:
            filters.append({"budget": {"$lte": request.max_budget}})
        if request.experience_years is not None:
            filters.append({"experience_years": {"$gte": request.experience_years}})
        if request.availability is not None:
            filters.append({"availability": {"$eq": request.availability}})
        if request.rating is not None:
            filters.append({"rating": {"$gte": request.rating}})

        if len(filters) > 1:
            where = {"$and": filters}
        elif len(filters) == 1:
            where = filters[0]

        # 3. Query ChromaDB
        collection = get_collection(request.collection_name)
        results = query_collection(
            collection, 
            [query_embedding], 
            n_results=request.top_k * 2, # Fetch more for potential reranking/sorting
            where=where if where else None
        )

        # 4. Format and Sort results
        hits = []
        for i in range(len(results['ids'][0])):
            hits.append({
                "id": results['ids'][0][i],
                "content": results['documents'][0][i],
                "metadata": results['metadatas'][0][i],
                "score": 1 - results['distances'][0][i] # Convert distance to similarity score
            })

        if request.sort_by == "budget":
            hits.sort(key=lambda x: x['metadata'].get('budget', 0), reverse=True)
        elif request.sort_by == "rating":
            hits.sort(key=lambda x: x['metadata'].get('rating', 0), reverse=True)
        else: # relevance
            hits.sort(key=lambda x: x['score'], reverse=True)

        return {"status": "success", "hits": hits[:request.top_k]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
