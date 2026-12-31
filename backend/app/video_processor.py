from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import cv2
import numpy as np
import torch
from ocsort.ocsort import OCSort
from ultralytics import YOLO


class VideoProcessor:
    def __init__(self, model_name: str = "yolo26n.pt") -> None:
        self.model = YOLO(model_name)
        self.model.to("cpu")
        self.model.eval()

    def process(
        self,
        source: Path,
        output_video: Path,
        output_json: Path,
        confidence: float,
    ) -> dict[str, Any]:
        capture = cv2.VideoCapture(str(source))
        if not capture.isOpened():
            raise RuntimeError(f"Could not open video: {source}")

        fps = capture.get(cv2.CAP_PROP_FPS) or 25.0
        width = int(capture.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(capture.get(cv2.CAP_PROP_FRAME_HEIGHT))
        frame_count = int(capture.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
        writer = cv2.VideoWriter(
            str(output_video),
            cv2.VideoWriter_fourcc(*"mp4v"),
            fps,
            (width, height),
        )
        if not writer.isOpened():
            capture.release()
            raise RuntimeError("Could not create annotated video")

        tracker = OCSort(
            det_thresh=confidence,
            max_age=30,
            min_hits=3,
            iou_threshold=0.3,
            delta_t=3,
            asso_func="iou",
            inertia=0.2,
            use_byte=True,
        )
        tracks: dict[int, dict[str, Any]] = {}
        detections: list[dict[str, Any]] = []
        frame_index = 0

        try:
            while True:
                ok, frame = capture.read()
                if not ok:
                    break

                result = self.model(
                    frame,
                    device="cpu",
                    classes=[0],
                    conf=confidence,
                    imgsz=640,
                    verbose=False,
                )[0]
                boxes = result.boxes
                if boxes is not None and len(boxes) > 0:
                    xyxy = boxes.xyxy.cpu().numpy()
                    scores = boxes.conf.cpu().numpy()
                    classes = boxes.cls.cpu().numpy()
                    dets = torch.tensor(
                        np.column_stack((xyxy, scores, classes)),
                        dtype=torch.float32,
                    )
                else:
                    dets = torch.empty((0, 6), dtype=torch.float32)

                online_targets = tracker.update(dets, frame_index)
                frame_detections = []
                for target in online_targets:
                    x1, y1, x2, y2, track_id, _cls, score = target
                    track_id = int(track_id)
                    score = float(score)
                    bbox = [float(x1), float(y1), float(x2), float(y2)]
                    frame_detections.append(
                        {
                            "track_id": track_id,
                            "confidence": round(score, 4),
                            "bbox": [round(value, 2) for value in bbox],
                        }
                    )
                    track = tracks.setdefault(
                        track_id,
                        {
                            "track_id": track_id,
                            "first_frame": frame_index,
                            "last_frame": frame_index,
                            "first_timestamp": round(frame_index / fps, 3),
                            "last_timestamp": round(frame_index / fps, 3),
                            "best_confidence": score,
                            "detections": 0,
                        },
                    )
                    track["last_frame"] = frame_index
                    track["last_timestamp"] = round(frame_index / fps, 3)
                    track["best_confidence"] = max(track["best_confidence"], score)
                    track["detections"] += 1

                    cv2.rectangle(frame, (int(x1), int(y1)), (int(x2), int(y2)), (220, 190, 40), 2)
                    cv2.putText(
                        frame,
                        f"Person {track_id} {score:.0%}",
                        (int(x1), max(18, int(y1) - 8)),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.55,
                        (220, 190, 40),
                        2,
                        cv2.LINE_AA,
                    )

                detections.append(
                    {
                        "frame": frame_index,
                        "timestamp": round(frame_index / fps, 3),
                        "detections": frame_detections,
                    }
                )
                writer.write(frame)
                frame_index += 1
        finally:
            capture.release()
            writer.release()

        summary = {
            "device": "cpu",
            "detector": "YOLO26n",
            "tracker": "OCSort",
            "confidence": confidence,
            "fps": round(fps, 3),
            "width": width,
            "height": height,
            "frame_count": frame_count,
            "processed_frames": frame_index,
            "duration": round(frame_index / fps, 3),
            "unique_tracks": len(tracks),
            "total_detections": sum(track["detections"] for track in tracks.values()),
            "tracks": sorted(tracks.values(), key=lambda track: track["track_id"]),
        }
        output_json.write_text(json.dumps(summary, indent=2), encoding="utf-8")
        return summary

