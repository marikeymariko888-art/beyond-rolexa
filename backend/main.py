from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="BEYOND ROLEXA Backend API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EvaluationRequest(BaseModel):
    avatar: str
    user_state: str
    profession: str
    scenario_title: str
    answer: str
    seconds_left: int = 60


class EvaluationResponse(BaseModel):
    score: int
    verdict: str
    safety: str
    time_status: str
    logic_status: str
    feedback: list[str]
    recommendation: str


PROFESSION_KEYWORDS: dict[str, list[str]] = {
    "Surgery": ["bleeding", "pressure", "safe", "safety", "sequence", "instrument", "check", "monitor"],
    "Culinary": ["allergy", "substitute", "time", "temperature", "order", "quality", "check", "prep"],
    "Virtual School": ["safety", "experiment", "check", "analyze", "step", "control", "result", "measure"],
}


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "project": "BEYOND ROLEXA"}


@app.post("/api/evaluate", response_model=EvaluationResponse)
def evaluate_answer(payload: EvaluationRequest) -> EvaluationResponse:
    text = payload.answer.strip()
    lowered = text.lower()
    keywords = PROFESSION_KEYWORDS.get(payload.profession, ["safety", "check", "sequence", "time"])

    matched = [word for word in keywords if word in lowered]
    keyword_points = min(60, len(matched) * 12)
    detail_points = min(20, len(text) // 8)
    time_points = 20 if payload.seconds_left > 15 else 10

    score = min(100, max(25, keyword_points + detail_points + time_points))

    safety = "High" if len(matched) >= 2 else "Moderate"
    time_status = "On Schedule" if payload.seconds_left > 15 else "Needs Faster Pace"
    logic_status = "Clear Sequence" if len(text) >= 25 else "Needs More Detail"

    feedback = [
        (
            f"Detected key actions: {', '.join(matched)}."
            if matched
            else "Few domain safety, verification, or step-order terms detected."
        ),
        f"Mode: {payload.user_state} | Remaining time: {payload.seconds_left}s.",
    ]

    recommendation = (
        "State immediate safety and stabilization first, then detail the core "
        "execution steps and final verification."
    )

    return EvaluationResponse(
        score=score,
        verdict="Strong Decision" if score >= 75 else "Needs Improvement",
        safety=safety,
        time_status=time_status,
        logic_status=logic_status,
        feedback=feedback,
        recommendation=recommendation,
    )