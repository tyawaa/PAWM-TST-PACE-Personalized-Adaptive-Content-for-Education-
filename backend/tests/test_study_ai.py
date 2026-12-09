import json
import unittest
from unittest.mock import patch

import httpx
from fastapi import HTTPException

from app.config import Settings
from app.study_ai import study_help


class StudyHelpTest(unittest.IsolatedAsyncioTestCase):
    async def request_help(self, action, answer, status=200):
        settings = Settings("dbname=test", "x" * 32, openai_api_key="test")
        def respond(request):
            self.assertEqual(request.headers["Authorization"], "Bearer test")
            self.assertEqual(str(request.url), "https://api.openai.com/v1/chat/completions")
            body = json.loads(request.content)
            self.assertEqual(body["model"], "gpt-4o-mini")
            self.assertEqual(body["response_format"], {"type": "json_object"})
            self.assertEqual(json.loads(body["messages"][1]["content"]), {"concept": "food"})
            return httpx.Response(status, json={"choices": [{
                "finish_reason": "stop", "message": {"content": json.dumps(answer)}
            }]})

        client = httpx.AsyncClient(transport=httpx.MockTransport(respond))
        with patch("app.study_ai.httpx.AsyncClient", return_value=client):
            return await study_help(settings, action, {"concept": "food"})

    async def test_explanation(self):
        result = await self.request_help("explanation", {"explanation": "Apple berarti apel."})
        self.assertEqual(result.explanation, "Apple berarti apel.")

    async def test_practice(self):
        data = dict(prompt="Choose the fruit.", options=["apple", "bread", "milk", "rice"],
                    correct_index=0, explanation="Apple adalah buah.")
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
