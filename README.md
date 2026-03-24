# Bridge — AI Adviser Assistant

Upload a client portfolio. Get an instant FCA Consumer Duty suitability report. Powered by Claude.

Built for the Claude Hackathon @ Imperial College London — Track 3: Economic Empowerment & Education.

## What it does

Financial advisers upload a client's portfolio (PDF, XLSX, DOCX, CSV, or JSON) and Claude generates a comprehensive Consumer Duty suitability report including:

- **Risk alignment** — does the portfolio match the client's stated risk profile?
- **Holdings analysis** — per-fund assessment with suitability ratings
- **Cost analysis** — weighted OCF calculation, fee comparisons, value assessment
- **Concentration risks** — geographic, sector, or asset class overexposure
- **Consumer Duty compliance** — FCA PS22/9 checklist (good faith, foreseeable harm, objectives, fair value)
- **Recommendations** — prioritised action items for the adviser

## The problem it solves

UK financial advisers are required under FCA Consumer Duty (July 2023) to demonstrate ongoing suitability of client portfolios. This process is manual, time-consuming (30-60 mins per client), and often inconsistent. Bridge makes it instant, structured, and auditable.

## Quick start

```bash
export ANTHROPIC_API_KEY="your-key"
./start.sh
```

Or manually:

```bash
# Terminal 1
cd backend && pip install -r requirements.txt && python server.py

# Terminal 2
cd frontend && npm install && npm run dev
```

Open http://localhost:5173

## Demo

3 mock portfolios are built in — click any to see a full report generated live:

- **Margaret Chen** (58, Moderate, £500k) — well-diversified retirement portfolio
- **David Okonkwo** (34, Adventurous, £120k) — high-growth with crypto exposure
- **Helen & Robert James** (67, Cautious, £400k) — retirement income with high SJP fees

## Tech stack

- **Frontend**: React 18, Vite, Tailwind CSS, Chart.js
- **Backend**: FastAPI, Anthropic SDK (Claude claude-sonnet-4-20250514)
- **File parsing**: pdfplumber, python-docx, openpyxl
