from __future__ import annotations

import json
import shutil
import uuid
from pathlib import Path
from typing import Any

from fastapi import BackgroundTasks, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from .video_processor import VideoProcessor


BASE_DIR = Path(__file__).resolve().parents[2]
UPLOAD_DIR = BASE_DIR / "data" / "uploads"
JOB_DIR = BASE_DIR / "data" / "jobs"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
JOB_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Vigil CPU Video Intelligence", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

processor = VideoProcessor()
jobs: dict[str, dict[str, Any]] = {}


def run_job(job_id: str, source: Path, confidence: float) -> None:
    job = jobs[job_id]
    job["status"] = "processing"
    job["progress"] = "Loading YOLO26n and processing frames"
    output_video = JOB_DIR / job_id / "annotated.mp4"
    output_json = JOB_DIR / job_id / "summary.json"
    try:
        summary = processor.process(source, output_video, output_json, confidence)
        job.update(
            {
                "status": "complete",
                "progress": "Processing complete",
                "summary": summary,
                "video_url": f"/api/jobs/{job_id}/video",
            }
        )
    except Exception as exc:
        job.update({"status": "failed", "progress": "Processing failed", "error": str(exc)})


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "device": "cpu", "detector": "YOLO26n", "tracker": "OCSort"}


@app.post("/api/videos/upload")
async def upload_video(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    confidence: float = 0.78,
    camera: str = "Uploaded footage",
) -> dict[str, str]:
    if not file.filename:
        raise HTTPException(status_code=400, detail="A video file is required")
    if not 0.05 <= confidence <= 0.99:
        raise HTTPException(status_code=422, detail="Confidence must be between 0.05 and 0.99")
    suffix = Path(file.filename).suffix.lower()
    if suffix not in {".mp4", ".mov", ".avi", ".mkv"}:
        raise HTTPException(status_code=415, detail="Upload an MP4, MOV, AVI, or MKV video")

    job_id = uuid.uuid4().hex
    job_dir = JOB_DIR / job_id
    job_dir.mkdir(parents=True)
    source = UPLOAD_DIR / f"{job_id}{suffix}"
    with source.open("wb") as destination:
        shutil.copyfileobj(file.file, destination)

    jobs[job_id] = {
        "job_id": job_id,
        "status": "queued",
        "progress": "Queued for CPU processing",
        "camera": camera,
        "filename": file.filename,
        "confidence": confidence,
        "error": None,
    }
    background_tasks.add_task(run_job, job_id, source, confidence)
    return {"job_id": job_id, "status": "queued"}


@app.get("/api/jobs/{job_id}")
def get_job(job_id: str) -> dict[str, Any]:
    job = jobs.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@app.get("/api/jobs/{job_id}/summary")
def get_summary(job_id: str) -> dict[str, Any]:
    job = jobs.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    if job["status"] != "complete":
        raise HTTPException(status_code=409, detail=f"Job is {job['status']}")
    return job["summary"]


@app.get("/api/jobs/{job_id}/video")
def get_video(job_id: str) -> FileResponse:
    job = jobs.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    if job["status"] != "complete":
        raise HTTPException(status_code=409, detail=f"Job is {job['status']}")
    video = JOB_DIR / job_id / "annotated.mp4"
    if not video.exists():
        raise HTTPException(status_code=404, detail="Annotated video not found")
    return FileResponse(video, media_type="video/mp4", filename="annotated.mp4")

