import chromadb
from chromadb.config import Settings
import os
from dotenv import load_dotenv

load_dotenv()

CHROMA_PATH = os.getenv("CHROMA_DB_PATH", "./chroma_db")

client = chromadb.PersistentClient(path=CHROMA_PATH)

def get_collection(name="freelancer_matches"):
    return client.get_or_create_collection(
        name=name,
        metadata={"hnsw:space": "cosine"}
    )

def add_to_collection(collection, ids, embeddings, metadatas, documents):
    collection.upsert(
        ids=ids,
        embeddings=embeddings,
        metadatas=metadatas,
        documents=documents
    )

def query_collection(collection, query_embeddings, n_results=10, where=None):
    return collection.query(
        query_embeddings=query_embeddings,
        n_results=n_results,
        where=where
    )
