from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI(
    title="ReckonIQ — Financial Reconciliation API Engine",
    description="Python/FastAPI core service to handle massive multi-marketplace transactional reconciliations, audits, and LLM diagnostics.",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "ReckonIQ Audit Engine",
        "version": "1.0.0",
        "port_configuration": os.environ.get("PORT", "8000")
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
