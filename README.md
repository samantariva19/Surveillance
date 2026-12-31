# Vigil — Video Investigation Dashboard

Vigil is a React/Vite investigation dashboard with a FastAPI backend for CPU-only person detection and tracking.

## Current project status

### Frontend

- React 18 + Vite dashboard in `src/`.
- Existing dashboard UI, navigation, search, filters, static people cards, static camera timeline, and demo metrics remain available.
- Upload dialog accepts video files and sends them to the FastAPI backend.
- After upload, the frontend polls the job status and displays the completed annotated MP4 in the footage panel.
- Real backend totals replace the two dashboard metrics:
  - People detected: total tracked detections
  - Unique appearances: unique OCSort track IDs
- `VITE_API_URL` can override the backend URL; the default is `http://localhost:8000`.

### Backend

- FastAPI service in `backend/app/main.py`.
- CPU-only YOLO26n person detection using Ultralytics and PyTorch.
- OCSort tracking assigns persistent person IDs across frames.
- Uploads are accepted as MP4, MOV, AVI, or MKV.
- Processing runs as a FastAPI background task.
- Completed jobs return:
  - Annotated MP4
  - JSON summary with FPS, dimensions, duration, processed frames, unique tracks, total detections, and track timing
- Health endpoint verified with `200 OK`:
  - `GET /api/health`
- `yolo26n.pt` is downloaded automatically on the first model load.
- OpenCV is available and the backend currently runs on Python 3.12 with CPU PyTorch.

### Current limitations

- The dashboard's camera network, people cards, face matching, dwell time, footage totals, report export, and cross-camera insights are still demo/static UI.
- The upload dialog's Face matching toggle is presentation-only; this backend does not perform face matching.
- The upload dialog says footage is encrypted, but this project does not currently implement encryption.
- Job state is held in memory. Restarting the backend loses job status and completed job lookup.
- Uploaded videos and generated files are stored under `backend/data/`, but there is no cleanup or retention policy.
- The backend has no authentication, authorization, database, persistent job queue, or worker scaling.
- The upload UI displays an "up to 2 GB" message, but the backend does not currently enforce a size limit.
- OCSort is installed with `--no-deps` because the packaged `ocsort==0.0.2` dependency pins old `lap==0.4.0`, which does not build reliably on Python 3.12. The compatible current setup uses `lap>=0.5.12`, `filterpy>=1.4.5`, and `ocsort==0.0.2 --no-deps`.
- CPU processing is slower than GPU processing and long videos may take significant time.

## Project layout

```text
e:\demo
|-- index.html
|-- package.json
|-- src/
|   |-- App.jsx
|   |-- main.jsx
|   `-- styles.css
|-- backend/
|   |-- requirements.txt
|   |-- yolo26n.pt
|   `-- app/
|       |-- main.py
|       |-- video_processor.py
|       `-- __init__.py
`-- README.md
```

## Frontend setup

```powershell
cd E:\demo
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

To use a different backend URL:

```powershell
$env:VITE_API_URL="http://localhost:8000"
npm run dev
```

## Backend setup on Windows

Use Python 3.12 or another supported Python version.

```powershell
cd E:\demo\backend
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
python -m pip install fastapi "uvicorn[standard]" python-multipart "numpy>=1.26,<3" "opencv-python-headless>=4.10,<5" "ultralytics>=8.4.0"
python -m pip install "lap>=0.5.12" "filterpy>=1.4.5"
python -m pip install ocsort==0.0.2 --no-deps
```

The first model load downloads `yolo26n.pt` automatically. The current project already contains `backend/yolo26n.pt`.

## Run the project

Start the backend:

```powershell
cd E:\demo\backend
.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Start the frontend in another terminal:

```powershell
cd E:\demo
npm run dev
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Verify CPU backend, detector, and tracker |
| POST | `/api/videos/upload` | Upload video and queue background processing |
| GET | `/api/jobs/{job_id}` | Read queued, processing, complete, or failed status |
| GET | `/api/jobs/{job_id}/summary` | Read completed JSON summary |
| GET | `/api/jobs/{job_id}/video` | Download completed annotated MP4 |

FastAPI interactive documentation:

```text
http://localhost:8000/docs
```

## Processing flow

1. The frontend uploads a video with a confidence value and camera/source label.
2. FastAPI saves the upload and creates an in-memory job.
3. A background task loads the YOLO26n model on CPU.
4. OpenCV reads frames and writes the annotated MP4.
5. YOLO26n detects only COCO class `person`.
6. OCSort associates detections into persistent track IDs.
7. The frontend polls `/api/jobs/{job_id}` until processing completes.
8. The frontend displays `/api/jobs/{job_id}/video` and updates the real totals.

## Build validation

Frontend production build:

```powershell
cd E:\demo
npm run build
```

Backend syntax check:

```powershell
cd E:\demo
python -m compileall -q backend/app
```
