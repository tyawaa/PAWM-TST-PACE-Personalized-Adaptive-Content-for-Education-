import json
import unittest
from unittest.mock import patch

import httpx
from app.config import Settings
from app.study_ai import study_help
from fastapi import HTTPException


class StudyHelpTest(unittest.IsolatedAsyncioTestCase):
    async def request_help(self, action, answer, status=200):
        settings = Settings("dbname=test", "x" * 32, gemini_api_key="test")

        def respond(request):
            self.assertEqual(request.headers["x-goog-api-key"], "test")
            self.assertEqual(request.url.host, "generativelanguage.googleapis.com")
            self.assertEqual(
                request.url.path, "/v1beta/models/gemini-3.1-flash-lite:generateContent"
            )
            body = json.loads(request.content)
            self.assertEqual(body["generationConfig"]["responseMimeType"], "application/json")
            self.assertEqual(
                json.loads(body["contents"][0]["parts"][0]["text"]), {"concept": "food"}
            )
            return httpx.Response(
                status,
                json={
                    "candidates": [
                        {
                            "finishReason": "STOP",
                            "content": {
                                "parts": [
                                    {"thought": True, "text": "planning"},
                                    {"text": json.dumps(answer)},
                                ]
                            },
                        }
                    ]
                },
            )

        client = httpx.AsyncClient(transport=httpx.MockTransport(respond))
        with patch("app.study_ai.httpx.AsyncClient", return_value=client):
            return await study_help(settings, action, {"concept": "food"})

    async def test_explanation(self):
        result = await self.request_help("explanation", {"explanation": "Apple berarti apel."})
        self.assertEqual(result.explanation, "Apple berarti apel.")

    async def test_practice(self):
        data = dict(
            prompt="Choose the fruit.",
            options=["apple", "bread", "milk", "rice"],
            correct_index=0,
            explanation="Apple adalah buah.",
        )
        self.assertEqual((await self.request_help("practice", data)).model_dump(), data)
        for invalid in (dict(correct_index=4), dict(options=["apple"] * 4)):
            with self.assertRaises(HTTPException) as error:
                await self.request_help("practice", data | invalid)
            self.assertEqual(error.exception.status_code, 502)

    async def test_quota_limit(self):
        with self.assertRaises(HTTPException) as error:
            await self.request_help("practice", {}, 429)
        self.assertEqual(error.exception.status_code, 429)

    async def test_unconfigured(self):
        with self.assertRaises(HTTPException) as error:
            await study_help(Settings("dbname=test", "x" * 32), "explanation", {})
        self.assertEqual(error.exception.status_code, 503)
