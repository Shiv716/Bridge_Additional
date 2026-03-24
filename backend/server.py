"""
Bridge AI Adviser Assistant — Backend
Upload a client portfolio → Claude generates a Consumer Duty suitability report.
"""

import os
import json
import tempfile
from typing import Optional
from datetime import datetime

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import anthropic
import pdfplumber
from docx import Document as DocxDocument
import openpyxl
import io

# ─── Config ───────────────────────────────────────────────────────────
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
CLAUDE_MODEL = "claude-sonnet-4-20250514"

# ─── App ──────────────────────────────────────────────────────────────
app = FastAPI(title="Bridge AI Adviser Assistant", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

claude = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY) if ANTHROPIC_API_KEY else None

# ─── File Extraction ──────────────────────────────────────────────────

def extract_pdf(file_bytes: bytes) -> str:
    with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp:
        tmp.write(file_bytes)
        tmp_path = tmp.name
    parts = []
    try:
        with pdfplumber.open(tmp_path) as pdf:
            for page in pdf.pages:
                text = page.extract_text()
                if text:
                    parts.append(text)
                for table in page.extract_tables():
                    for row in table:
                        cells = [str(c) if c else "" for c in row]
                        parts.append(" | ".join(cells))
    finally:
        os.unlink(tmp_path)
    return "\n\n".join(parts)


def extract_docx(file_bytes: bytes) -> str:
    doc = DocxDocument(io.BytesIO(file_bytes))
    parts = [p.text for p in doc.paragraphs if p.text.strip()]
    for table in doc.tables:
        for row in table.rows:
            cells = [cell.text.strip() for cell in row.cells]
            parts.append(" | ".join(cells))
    return "\n\n".join(parts)


def extract_xlsx(file_bytes: bytes) -> str:
    wb = openpyxl.load_workbook(io.BytesIO(file_bytes), data_only=True)
    parts = []
    for sheet in wb.sheetnames:
        ws = wb[sheet]
        parts.append(f"=== {sheet} ===")
        for row in ws.iter_rows(values_only=True):
            cells = [str(c) if c is not None else "" for c in row]
            if any(cells):
                parts.append(" | ".join(cells))
    return "\n\n".join(parts)


def extract_text(file_bytes: bytes) -> str:
    return file_bytes.decode("utf-8", errors="replace")


def extract_file(file_bytes: bytes, filename: str) -> str:
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    extractors = {
        "pdf": extract_pdf,
        "docx": extract_docx,
        "xlsx": extract_xlsx,
        "xls": extract_xlsx,
        "csv": extract_text,
        "txt": extract_text,
        "json": extract_text,
    }
    extractor = extractors.get(ext, extract_text)
    return extractor(file_bytes)


# ─── Consumer Duty Report Prompt ──────────────────────────────────────

SYSTEM_PROMPT = """You are an expert UK financial compliance analyst working for Bridge Investment Intelligence, a platform that helps independent financial advisers meet their Consumer Duty obligations.

You are generating a Consumer Duty Suitability Report based on a client's portfolio data.

The FCA's Consumer Duty (PS22/9) requires advisers to:
1. Act in good faith toward retail customers
2. Avoid causing foreseeable harm
3. Enable and support customers to pursue their financial objectives

Your report must be thorough, professional, and written in clear English that both the adviser and their client could understand.

RESPOND WITH VALID JSON ONLY. No markdown, no backticks. The JSON structure must be:

{
  "client_name": "...",
  "report_date": "YYYY-MM-DD",
  "executive_summary": "2-3 sentence overview of the portfolio and key findings",
  "suitability_rating": "Suitable" | "Partially Suitable" | "Requires Attention" | "Unsuitable",
  "risk_alignment": {
    "stated_profile": "...",
    "assessed_profile": "...",
    "aligned": true/false,
    "commentary": "..."
  },
  "holdings_analysis": [
    {
      "fund": "...",
      "value": 0,
      "allocation_pct": 0,
      "ocf": 0,
      "assessment": "Suitable" | "Monitor" | "Action Required",
      "rationale": "..."
    }
  ],
  "cost_analysis": {
    "weighted_ocf": 0.00,
    "annual_cost_estimate": 0,
    "cost_rating": "Competitive" | "Acceptable" | "Elevated" | "Excessive",
    "commentary": "..."
  },
  "concentration_risks": [
    {"risk": "...", "severity": "Low" | "Medium" | "High", "recommendation": "..."}
  ],
  "consumer_duty_checklist": {
    "acting_in_good_faith": {"pass": true/false, "notes": "..."},
    "avoiding_foreseeable_harm": {"pass": true/false, "notes": "..."},
    "enabling_financial_objectives": {"pass": true/false, "notes": "..."},
    "fair_value": {"pass": true/false, "notes": "..."}
  },
  "recommendations": [
    {"priority": "High" | "Medium" | "Low", "action": "...", "rationale": "..."}
  ],
  "adviser_notes": "Any additional notes for the adviser (not client-facing)"
}

Be specific. Reference actual fund names, percentages, and costs from the data. Flag genuine concerns — don't be generic. If the portfolio has real problems (concentration, high fees, risk mismatch), say so clearly."""


# ─── Endpoints ────────────────────────────────────────────────────────

@app.get("/")
async def health():
    return {"status": "ok", "service": "Bridge AI Adviser Assistant"}


@app.post("/analyse")
async def analyse_portfolio(file: UploadFile = File(...)):
    """Upload a portfolio file and get a Consumer Duty suitability report."""
    if not claude:
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not set")

    file_bytes = await file.read()
    filename = file.filename or "unknown"

    # Extract text
    try:
        text = extract_file(file_bytes, filename)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read file: {str(e)}")

    if not text.strip():
        raise HTTPException(status_code=400, detail="No data could be extracted from the file")

    # Call Claude
    try:
        response = claude.messages.create(
            model=CLAUDE_MODEL,
            max_tokens=8000,
            system=SYSTEM_PROMPT,
            messages=[{
                "role": "user",
                "content": f"Generate a Consumer Duty suitability report for the following client portfolio data:\n\n{text}"
            }]
        )
        raw = response.content[0].text

        # Parse JSON
        json_start = raw.find("{")
        json_end = raw.rfind("}") + 1
        if json_start >= 0 and json_end > json_start:
            report = json.loads(raw[json_start:json_end])
        else:
            raise ValueError("No JSON in response")

    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Failed to parse Claude's response as JSON")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

    return {
        "report": report,
        "source_file": filename,
        "generated_at": datetime.utcnow().isoformat(),
        "model": CLAUDE_MODEL,
    }


@app.post("/analyse-text")
async def analyse_portfolio_text(data: dict):
    """Analyse portfolio from raw text/JSON (for demo mode with mock data)."""
    if not claude:
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not set")

    text = data.get("text", "")
    if not text.strip():
        raise HTTPException(status_code=400, detail="No portfolio data provided")

    try:
        response = claude.messages.create(
            model=CLAUDE_MODEL,
            max_tokens=8000,
            system=SYSTEM_PROMPT,
            messages=[{
                "role": "user",
                "content": f"Generate a Consumer Duty suitability report for the following client portfolio data:\n\n{text}"
            }]
        )
        raw = response.content[0].text

        json_start = raw.find("{")
        json_end = raw.rfind("}") + 1
        if json_start >= 0 and json_end > json_start:
            report = json.loads(raw[json_start:json_end])
        else:
            raise ValueError("No JSON in response")

    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Failed to parse response")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

    return {
        "report": report,
        "source_file": "manual_input",
        "generated_at": datetime.utcnow().isoformat(),
        "model": CLAUDE_MODEL,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
