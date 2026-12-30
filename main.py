"""API that answers a question with the matching Small Claims Court rules."""
from fastapi import FastAPI, Query
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from search import search_rules

SOURCE_URL = "https://www.ontario.ca/laws/regulation/980258"

app = FastAPI(title="Ontario Small Claims Rules Search")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

class RuleResult(BaseModel):
    number: str
    heading: str
    text: str
    citation: str
    score: int


class SearchResponse(BaseModel):
    question: str
    source_url: str
    results: list[RuleResult]


@app.get("/search", response_model=SearchResponse)
def search(q: str = Query(min_length=3, max_length=300)):
    results = [
        {**rule, "citation": f"O. Reg. 258/98, r. {rule['number']}"}
        for rule in search_rules(q)
    ]
    return {"question": q, "source_url": SOURCE_URL, "results": results}
