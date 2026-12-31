# Vigil FastAPI backend

This backend runs detection and tracking entirely on CPU.

## Setup on Windows

```powershell
cd E:\demo\backend
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
python -m pip install -r requirements.txt
```

The first YOLO26n inference downloads `yolo26n.pt` automatically.

## Run

```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The frontend runs separately with `npm run dev`. Set `VITE_API_URL` if the backend is not on `http://localhost:8000`.
