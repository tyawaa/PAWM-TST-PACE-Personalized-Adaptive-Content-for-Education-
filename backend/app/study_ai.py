import json
from typing import Annotated, Literal

import httpx
from fastapi import HTTPException
from pydantic import BaseModel, Field, StringConstraints, ValidationError, field_validator

from .config import Settings
from .database import connect

StudyAction = Literal["explanation", "practice"]
StudyText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1500)]


class Explanation(BaseModel):
    explanation: StudyText


class PracticeQuestion(Explanation):
    prompt: StudyText
    options: Annotated[list[StudyText], Field(min_length=4, max_length=4)]
    correct_index: Annotated[int, Field(strict=True, ge=0, le=3)]

    @field_validator("options")
    @classmethod
    def distinct_options(cls, values: list[str]) -> list[str]:
        if len({value.casefold() for value in values}) != len(values):
            raise ValueError("Pilihan harus berbeda.")
        return values


def question_context(database_url: str, user_id: str, assessment_id: str, question_id: str):
    with connect(database_url) as db:
        row = db.execute(
            "SELECT concept_id, snapshot_json, submitted_at, answers_json FROM assessments "
            "WHERE id=%s AND user_id=%s",
            (assessment_id, user_id),
        ).fetchone()
    if not row:
        raise HTTPException(404, "Asesmen tidak ditemukan.")
    if not row["submitted_at"]:
        raise HTTPException(409, "Kirim jawaban terlebih dahulu.")
    for question in json.loads(row["snapshot_json"])["questions"]:
        if question["id"] == question_id:
            options = json.loads(question["options_json"])
            return {
                "concept": row["concept_id"],
                "prompt": question["prompt"],
                "selected": options[json.loads(row["answers_json"])[question_id]],
                "correct": options[question["correct_index"]],
                "reference": question["explanation"],
            }
    raise HTTPException(404, "Soal tidak ditemukan.")


async def study_help(settings: Settings, action: StudyAction, context: dict):
    if not settings.gemini_api_key:
        raise HTTPException(503, "Fitur AI belum diaktifkan oleh pengelola PACE.")
    if action == "explanation":
        instruction = (
            "Jelaskan dalam 2-3 kalimat bahasa Indonesia mengapa pilihan siswa tepat atau "
            "keliru berdasarkan kunci dan referensi. Berikan satu contoh. "
            "Kembalikan objek JSON dengan properti teks explanation."
        )
        schema = Explanation
    else:
        instruction = (
            "Buat satu soal bahasa Inggris baru yang mandiri dengan konsep dan tingkat kesulitan "
            "yang sama, menggunakan contoh berbeda. Sertakan teks bacaan bila diperlukan. "
            "Sediakan empat pilihan berbeda dengan satu jawaban benar dan pembahasan singkat "
            "bahasa Indonesia. Kembalikan objek JSON dengan prompt (teks), options (daftar pilihan),"
            " correct_index (indeks jawaban benar mulai dari nol), dan explanation (teks)."
        )
        schema = PracticeQuestion
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/{settings.gemini_model}:generateContent",
                headers={"x-goog-api-key": settings.gemini_api_key},
                json={
                    "systemInstruction": {"parts": [{"text": instruction}]},
                    "contents": [
                        {
                            "role": "user",
                            "parts": [{"text": json.dumps(context, ensure_ascii=False)}],
                        }
                    ],
                    "generationConfig": {"responseMimeType": "application/json"},
                },
            )
            if response.status_code == 429:
                raise HTTPException(429, "Batas penggunaan Gemini tercapai. Coba lagi nanti.")
            response.raise_for_status()
        candidate = response.json()["candidates"][0]
        if candidate["finishReason"] != "STOP":
            raise ValueError("Incomplete Gemini response")
        content = "".join(
            part["text"]
            for part in candidate["content"]["parts"]
            if isinstance(part, dict) and not part.get("thought")
        )
        return schema.model_validate_json(content)
    except httpx.HTTPError:
        raise HTTPException(503, "Layanan AI sedang tidak tersedia. Coba lagi nanti.") from None
    except (KeyError, IndexError, ValueError, TypeError, ValidationError):
        raise HTTPException(502, "Jawaban AI belum bisa digunakan. Coba lagi.") from None
