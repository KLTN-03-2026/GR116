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
LLM_MODEL = os.getenv("LLM_MODEL", "gemini-3-flash-preview")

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

        # 2. Query ChromaDB (Fetch more candidates for re-ranking)
        fetch_size = request.top_k * 3
        collection = get_collection(request.collection_name)
        results = query_collection(collection, [query_embedding], n_results=fetch_size)

        # 3. Check query cache
        cache_key = f"{request.text}_{request.collection_name}_{request.top_k}"
        if cache_key in QUERY_CACHE:
            return QUERY_CACHE[cache_key]

        candidates = []
        for i in range(len(results['ids'][0])):
            candidates.append({
                "id": results['ids'][0][i],
                "content": results['documents'][0][i],
                "metadata": results['metadatas'][0][i]
            })

        # Phase 1 Upgrade: Deep Contextual Re-ranking
        prompt = f"""
        [ADVANCED AI MATCHING ENGINE v2.0 - CROSS-ENCODER MODE]
        
        CONTEXT:
        Bạn là một chuyên gia Tuyển dụng IT cao cấp. Nhiệm vụ của bạn là thẩm định danh sách ứng viên từ cơ sở dữ liệu và chọn ra những người xuất sắc nhất cho yêu cầu này.
        
        JOB REQUIREMENT:
        "{request.text}"
        
        CANDIDATES DATA:
        {json.dumps(candidates, ensure_ascii=False)}

        THẨM ĐỊNH CHUYÊN SÂU (RE-RANKING CRITERIA):
        1. SENIORITY ALIGNMENT: Phân biệt rõ "Junior" vs "Senior" vs "Architect". Một Senior React không chỉ biết hooks mà phải biết Performance Optimization, Design Patterns.
        2. SKILL PROXIMITY: Ưu tiên ứng viên có project thực tế sử dụng stack yêu cầu, không chỉ liệt kê từ khóa.
        3. DOMAIN MATCH: Nếu job yêu cầu "Fintech" hoặc "E-commerce", hãy ưu tiên ứng viên có kinh nghiệm tương đương.
        4. SCORE RANGE:
           - 90-100: Top tier, vượt mong đợi, khớp hoàn hảo 95%+.
           - 80-89: Ứng viên mạnh, đáp ứng đầy đủ yêu cầu chính.
           - 60-79: Phù hợp một phần, cần bổ trợ thêm.
           - <60: Không khuyến khích.

        OUTPUT REQUIREMENTS:
        - Trả về danh sách TOP {request.top_k} ứng viên tốt nhất.
        - Giữ nguyên "id" chính xác từ dữ liệu đầu vào.
        - Định dạng: JSON array (no markdown blocks).

        FIELD SPECIFICATIONS:
        - "id": string
        - "score": integer (0-100)
        - "suitability_level": "Tuyệt vời" | "Rất tốt" | "Phù hợp" | "Cần cân nhắc"
        - "analysis": {{"skills": "...", "seniority": "...", "gap": "..."}}
        - "explanation": Giải thích chuyên sâu (tiếng Việt) + Giá trị cốt lõi (English summary).

        JSON Output:
        """

        response = model.generate_content(prompt)
        clean_text = response.text.replace('```json', '').replace('```', '').strip()
        
        # Robust JSON parsing
        try:
            ranked_results = json.loads(clean_text)
        except json.JSONDecodeError:
            # Fallback if LLM outputs extra text
            start_idx = clean_text.find('[')
            end_idx = clean_text.rfind(']') + 1
            ranked_results = json.loads(clean_text[start_idx:end_idx])

        # Final sort verify
        ranked_results.sort(key=lambda x: x.get('score', 0), reverse=True)
        final_matches = ranked_results[:request.top_k]
        
        output = {"status": "success", "matches": final_matches}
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

        # Phase 1 Upgrade: Search AI Enrichment
        if len(hits) > 0 and request.sort_by == "relevance":
            # Optional: Use LLM to refine top search results for semantic relevance
            # For brevity, we'll stick to vector sort for generic search, 
            # but we could apply the same re-ranker as query_matches here.
            hits.sort(key=lambda x: x['score'], reverse=True)
        elif request.sort_by == "budget":
            hits.sort(key=lambda x: x['metadata'].get('budget', 0), reverse=True)
        elif request.sort_by == "rating":
            hits.sort(key=lambda x: x['metadata'].get('rating', 0), reverse=True)

        return {"status": "success", "hits": hits[:request.top_k]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
