# Ontario Small Claims Rules Search (v1)

A full-stack legal research tool for searching **Ontario Small Claims Court Rules (O. Reg. 258/98)** in plain language, built from a paralegal's perspective to bridge everyday legal questions with exact regulatory citations.

> **Version:** v1 (MVP) — initial working full-stack release with deterministic plain-language synonym search, automated API tests, and a clean React + TypeScript interface.

---

## Tech Stack

- **Backend:** Python 3, **FastAPI**, **Uvicorn**, **pytest** (OpenAPI 3.1 / Swagger UI at `/docs`)
- **Frontend:** **React**, **TypeScript**, **Vite**
- **Data / Source:** Ontario Small Claims Court Rules — *O. Reg. 258/98* (`rules.json`)

---

## Current Features (v1)

- **Plain-language search API (`GET /search?q=...`)** with input validation (`3–300` characters, `422` validation responses) and direct citations.
- **Synonym expansion** (`search.py`) so everyday questions like *"someone sued me what is the deadline"* map cleanly to legal terminology in the rules (e.g., *claim*, *defence*, *days*, *time*).
- **Automated testing (`pytest`)** covering rule lookup, citations, empty results, validation errors, and plain-language queries.
- **User-friendly React + TypeScript UI** featuring:
  - Sample query chips for quick testing
  - Color-coded **Match Meter** (dark green *Strong match*, medium green *Good match*, light green *Partial match*) instead of raw numeric scores
  - Explicit **loading**, **empty**, and **422 validation error** states

---

## Running Locally

### 1. Backend (FastAPI)
```bash
python -m venv .venv
# Windows:
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m pytest -v
uvicorn main:app --reload