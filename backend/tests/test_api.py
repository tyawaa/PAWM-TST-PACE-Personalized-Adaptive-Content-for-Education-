import json
import os
import unittest
import uuid
from collections.abc import Iterator
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone

import jwt
from app.config import Settings
from app.database import connect
from app.main import create_app
from app.seed import seed_demo
from fastapi.testclient import TestClient
from psycopg import sql
from psycopg.conninfo import make_conninfo


@contextmanager
def isolated_database(database_url: str) -> Iterator[str]:
    """Create and remove only this test run's unique schema on a real PostgreSQL server."""
    schema: str = "pace_test_" + uuid.uuid4().hex
    with connect(database_url) as db:
        db.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema)))
    try:
        yield make_conninfo(database_url, options=f"-csearch_path={schema}")
    finally:
        with connect(database_url) as db:
            db.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(schema)))


class PaceAPITest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.database = isolated_database(os.environ["TEST_DATABASE_URL"])
        cls.database_url = cls.database.__enter__()
        cls.addClassCleanup(cls.database.__exit__, None, None, None)
        cls.settings = Settings(
            cls.database_url,
            "s" * 48,
            {"group-a": "a" * 40, "group-b": "b" * 40},
        )
        cls.client = TestClient(create_app(cls.settings))
        cls.client.__enter__()
        seed_demo(cls.settings.database_url)

    @classmethod
    def tearDownClass(cls):
        cls.client.__exit__(None, None, None)

    def account(self, suffix=""):
        username = "siswa_" + self._testMethodName.lower() + suffix
        # Batas username 40 karakter.
        username = username[:35] + suffix
        response = self.client.post(
            "/api/auth/register",
            json={"name": "Siswa Uji", "username": username, "password": "Test-only-123!"},
        )
        self.assertEqual(response.status_code, 201, response.text)
        return response.json(), {"Authorization": "Bearer " + response.json()["access_token"]}

    def assessment(self, headers, concept="daily-vocabulary"):
        response = self.client.post(
            "/api/assessments", json={"concept_id": concept}, headers=headers
        )
        self.assertEqual(response.status_code, 201, response.text)
        return response.json()

    def answers(self, assessment, correct=5):
        with connect(self.settings.database_url) as db:
            snapshot = db.execute(
                "SELECT snapshot_json FROM assessments WHERE id=%s", (assessment["id"],)
            ).fetchone()["snapshot_json"]
        return {
            "answers": [
                {
                    "question_id": q["id"],
                    "selected_index": q["correct_index"]
                    if index < correct
                    else (q["correct_index"] + 1) % 4,
                }
                for index, q in enumerate(json.loads(snapshot)["questions"])
            ]
        }

    def submit(self, assessment, headers, correct=5):
        return self.client.post(
            f"/api/assessments/{assessment['id']}/submit",
            json=self.answers(assessment, correct),
            headers=headers,
        )

    def test_question_help_requires_own_submitted_assessment(self):
        _, owner = self.account("a")
        _, other = self.account("b")
        assessment = self.assessment(owner)
        base = f"/api/assessments/{assessment['id']}/questions/"
        path = base + assessment["questions"][0]["id"] + "/ai/explanation"
        self.assertEqual(self.client.post(path).status_code, 401)
        self.assertEqual(self.client.post(path, headers=other).status_code, 404)
        self.assertEqual(self.client.post(path, headers=owner).status_code, 409)
        self.assertEqual(self.submit(assessment, owner).status_code, 200)
        self.assertEqual(self.client.post(path, headers=owner).status_code, 503)
        response = self.client.post(base + "missing/ai/practice", headers=owner)
        self.assertEqual(response.status_code, 404)

    def test_swagger_documentation_and_openapi(self) -> None:
        docs = self.client.get("/api/docs")
        self.assertEqual(docs.status_code, 200)
        self.assertIn("text/html", docs.headers["content-type"])
        self.assertIn("SwaggerUIBundle", docs.text)
        self.assertIn("PACE Core API", docs.text)
        self.assertIn("/api/openapi.json", docs.text)
        self.assertEqual(self.client.get("/api").text, docs.text)
        self.assertEqual(self.client.get("/api/docs/oauth2-redirect").status_code, 200)

        response = self.client.get("/api/openapi.json")
        self.assertEqual(response.status_code, 200)
        schema = response.json()
        self.assertEqual(schema["info"]["title"], "PACE Core API")
        self.assertEqual(schema["paths"]["/api/me"]["get"]["security"], [{"HTTPBearer": []}])
        self.assertEqual(
            schema["paths"]["/api/partner/concepts"]["get"]["security"], [{"APIKeyHeader": []}]
        )
        self.assertNotIn("/api", schema["paths"])
        self.assertNotIn("/openapi.json", schema["paths"])
        self.assertEqual(self.client.get("/openapi.json").json(), schema)
        self.assertEqual(self.client.get("/redoc").status_code, 200)

    def test_auth_and_secret_redaction(self):
        account, headers = self.account()
        self.assertNotIn("password_hash", account["user"])
        response = self.client.post(
            "/api/auth/login",
            json={"username": account["user"]["username"], "password": "Test-only-123!"},
        )
        self.assertEqual(response.status_code, 200)
        self.assertNotIn("password_hash", response.text)
        duplicate = self.client.post(
            "/api/auth/register",
            json={
                "name": "Siswa Uji",
                "username": account["user"]["username"],
                "password": "Test-only-123!",
            },
        )
        self.assertEqual(duplicate.status_code, 409)
        self.assertEqual(self.client.get("/api/me", headers=headers).status_code, 200)
        self.assertEqual(self.client.get("/api/progress").status_code, 401)
        with connect(self.settings.database_url) as db:
            password_hash = db.execute(
                "SELECT password_hash FROM users WHERE id=%s", (account["user"]["id"],)
            ).fetchone()["password_hash"]
        self.assertTrue(password_hash.startswith("$argon2"))
        invalid = self.client.post("/api/auth/login", json={"username": "abc", "password": "short"})
        self.assertEqual(invalid.status_code, 422)
        self.assertTrue(all("input" not in item for item in invalid.json()["detail"]))

    def test_wrong_expired_and_forged_tokens(self):
        account, _ = self.account()
        wrong_login = self.client.post(
            "/api/auth/login",
            json={"username": account["user"]["username"], "password": "wrong-password"},
        )
        self.assertEqual(wrong_login.status_code, 401)
        payload = {
            "sub": account["user"]["id"],
            "iss": "pace-core",
            "aud": "pace-mobile",
            "iat": datetime.now(timezone.utc),
            "exp": datetime.now(timezone.utc) - timedelta(minutes=1),
        }
        expired = jwt.encode(payload, self.settings.jwt_secret, algorithm="HS256")
        for token in [expired, "garbage", jwt.encode({**payload, "exp": 9999999999}, "x" * 48)]:
            response = self.client.get(
                "/api/progress", headers={"Authorization": "Bearer " + token}
            )
            self.assertEqual(response.status_code, 401)

    def test_no_answer_keys_or_explanations_before_submission(self):
        _, headers = self.account()
        assessment = self.assessment(headers)
        text = json.dumps(assessment)
        self.assertNotIn("correct_index", text)
        self.assertNotIn("explanation", text)

    def test_threshold_and_recommendation_prerequisite(self):
        _, headers = self.account()
        locked = self.client.post(
            "/api/assessments", json={"concept_id": "daily-reading"}, headers=headers
        )
        self.assertEqual(locked.status_code, 409)
        assessment = self.assessment(headers)
        result = self.submit(assessment, headers, correct=3)
        self.assertEqual(result.json()["score"], 60)
        self.assertEqual(result.json()["status"], "needs_practice")
        recommendation = self.client.get("/api/recommendations", headers=headers).json()
        self.assertEqual(recommendation["items"][0]["action"], "practice")
        next_assessment = self.assessment(headers)
        self.assertEqual(
            self.submit(next_assessment, headers, correct=4).json()["status"], "mastered"
        )
        self.assessment(headers, "daily-reading")

    def test_replay_is_idempotent_and_mutation_rejected(self):
        _, headers = self.account()
        assessment = self.assessment(headers)
        first = self.submit(assessment, headers, 4)
        replay = self.submit(assessment, headers, 4)
        self.assertEqual(first.json(), replay.json())
        self.assertEqual(self.submit(assessment, headers, 3).status_code, 409)
        with connect(self.settings.database_url) as db:
            count = db.execute(
                "SELECT COUNT(*) AS count FROM progress WHERE assessment_id=%s", (assessment["id"],)
            ).fetchone()["count"]
        self.assertEqual(count, 1)

    def test_concurrent_replay_is_idempotent(self):
        _, headers = self.account()
        assessment = self.assessment(headers)
        payload = self.answers(assessment)

        def send(_):
            return self.client.post(
                f"/api/assessments/{assessment['id']}/submit", json=payload, headers=headers
            )

        with ThreadPoolExecutor(max_workers=2) as executor:
            first, second = executor.map(send, range(2))
        self.assertEqual(first.status_code, 200)
        self.assertEqual(first.json(), second.json())

    def test_concurrent_sessions_preserve_newest_progress(self) -> None:
        _, headers = self.account()
        older, newer = self.assessment(headers), self.assessment(headers)
        with ThreadPoolExecutor(max_workers=2) as executor:
            first = executor.submit(self.submit, older, headers, 0)
            second = executor.submit(self.submit, newer, headers, 5)
            self.assertEqual(first.result().status_code, 200)
            self.assertEqual(second.result().status_code, 200)
        progress = self.client.get("/api/progress", headers=headers).json()["items"]
        selected = next(item for item in progress if item["concept_id"] == "daily-vocabulary")
        self.assertEqual(selected["assessment_id"], newer["id"])
        self.assertEqual(selected["score"], 100)

    def test_foreign_sessions_hidden_and_user_progress_isolated(self):
        _, first = self.account("a")
        _, second = self.account("b")
        assessment = self.assessment(first)
        self.assertEqual(
            self.client.get(f"/api/assessments/{assessment['id']}", headers=second).status_code, 404
        )
        self.assertEqual(self.submit(assessment, second).status_code, 404)
        self.submit(assessment, first)
        progress = self.client.get("/api/progress", headers=second).json()["items"]
        self.assertTrue(all(item["status"] == "not_assessed" for item in progress))

    def test_partial_duplicate_foreign_and_invalid_answers_rejected(self):
        _, headers = self.account()
        assessment = self.assessment(headers)
        answers = self.answers(assessment)["answers"]
        variants = [
            answers[:-1],
            answers + [answers[0]],
            [{"question_id": "unknown", "selected_index": 0}] + answers[1:],
            [{**answers[0], "selected_index": True}] + answers[1:],
            [{**answers[0], "selected_index": 4}] + answers[1:],
        ]
        for variant in variants:
            response = self.client.post(
                f"/api/assessments/{assessment['id']}/submit",
                json={"answers": variant},
                headers=headers,
            )
            self.assertEqual(response.status_code, 422, response.text)
        self.assertEqual(
            self.client.get(f"/api/assessments/{assessment['id']}", headers=headers).json()[
                "status"
            ],
            "in_progress",
        )

    def test_snapshot_survives_question_update(self):
        _, headers = self.account()
        assessment = self.assessment(headers, "greetings")
        payload = self.answers(assessment)
        with connect(self.settings.database_url) as db:
            db.execute(
                "UPDATE questions SET correct_index=(correct_index+1)%4 WHERE concept_id='greetings'"
            )
        try:
            result = self.client.post(
                f"/api/assessments/{assessment['id']}/submit", json=payload, headers=headers
            )
            self.assertEqual(result.json()["score"], 100)
        finally:
            with connect(self.settings.database_url) as db:
                db.execute(
                    "UPDATE questions SET correct_index=(correct_index+3)%4 WHERE concept_id='greetings'"
                )

    def test_delayed_old_session_cannot_overwrite_new_progress(self):
        _, headers = self.account()
        older, newer = self.assessment(headers), self.assessment(headers)
        self.submit(newer, headers, 5)
        self.submit(older, headers, 0)
        progress = self.client.get("/api/progress", headers=headers).json()["items"]
        selected = next(item for item in progress if item["concept_id"] == "daily-vocabulary")
        self.assertEqual(selected["score"], 100)
        self.assertEqual(selected["assessment_id"], newer["id"])

    def test_partner_keys_and_learner_namespaces(self):
        headers_a, headers_b = {"X-API-Key": "a" * 40}, {"X-API-Key": "b" * 40}
        self.assertEqual(self.client.get("/api/partner/concepts").status_code, 401)
        self.assertEqual(
            self.client.get("/api/partner/concepts", headers={"X-API-Key": "invalid"}).status_code,
            401,
        )
        base = "/api/partner/learners/student-001"
        response = self.client.post(
            base + "/assessments", json={"concept_id": "daily-vocabulary"}, headers=headers_a
        )
        self.assertEqual(response.status_code, 201, response.text)
        assessment = response.json()
        path = base + f"/assessments/{assessment['id']}"
        self.assertEqual(self.client.get(path, headers=headers_b).status_code, 404)
        result = self.client.post(
            path + "/submit", json=self.answers(assessment), headers=headers_a
        )
        self.assertEqual(result.json()["status"], "mastered")
        for item in self.client.get(base + "/progress", headers=headers_b).json()["items"]:
            self.assertEqual(item["status"], "not_assessed")

    def test_persistence_after_restart(self):
        _, headers = self.account()
        assessment = self.assessment(headers)
        self.submit(assessment, headers)
        with TestClient(create_app(self.settings)) as restarted:
            progress = restarted.get("/api/progress", headers=headers).json()["items"]
        selected = next(item for item in progress if item["concept_id"] == "daily-vocabulary")
        self.assertEqual(selected["status"], "mastered")

    def test_partner_travel_quizzes_can_be_completed(self):
        headers = {"X-API-Key": "a" * 40}
        expected_counts = {
            "travel-vocabulary": 15,
            "museum-history-vocabulary": 10,
            "crafts-traditions-vocabulary": 10,
            "beach-river-vocabulary": 10,
        }
        catalog = self.client.get("/api/partner/concepts", headers=headers).json()["items"]
        self.assertTrue(expected_counts.keys() <= {concept["id"] for concept in catalog})
        base = "/api/partner/learners/travel-quiz-test"
        for concept_id, expected_count in expected_counts.items():
            with self.subTest(concept_id=concept_id):
                materials = self.client.get(f"/api/concepts/{concept_id}/materials")
                self.assertEqual(materials.status_code, 200, materials.text)
                self.assertTrue(materials.json()["items"])
                response = self.client.post(
                    base + "/assessments", json={"concept_id": concept_id}, headers=headers
                )
                self.assertEqual(response.status_code, 201, response.text)
                assessment = response.json()
                questions = assessment["questions"]
                self.assertEqual(len(questions), expected_count)
                self.assertTrue(all("correct_index" not in question for question in questions))
                answers = [
                    {"question_id": question["id"], "selected_index": 0} for question in questions
                ]
                response = self.client.post(
                    base + f"/assessments/{assessment['id']}/submit",
                    json={"answers": answers},
                    headers=headers,
                )
                self.assertEqual(response.status_code, 200, response.text)
                result = response.json()
                self.assertEqual(result["total"], expected_count)
                self.assertEqual(len(result["feedback"]), expected_count)
                progress = self.client.get(base + "/progress", headers=headers).json()["items"]
                entry = next(item for item in progress if item["concept_id"] == concept_id)
                self.assertEqual(entry["assessment_id"], assessment["id"])
                self.assertEqual(entry["score"], result["score"])

    def test_demo_seed_idempotent_and_empty_unknown_catalog(self):
        seed_demo(self.settings.database_url)
        self.assertEqual(len(self.client.get("/api/concepts").json()["items"]), 8)
        self.assertEqual(
            self.client.get("/api/concepts", params={"topic": "unknown"}).json()["items"], []
        )
        self.assertEqual(self.client.get("/api/concepts/unknown/materials").status_code, 404)
        materials = self.client.get("/api/concepts/greetings/materials").json()["items"]
        self.assertFalse(materials[0]["reviewed"])

    def test_empty_database_is_valid_and_missing_questions_rejected(self):
        with isolated_database(self.settings.database_url) as database_url:
            settings = Settings(database_url, "t" * 48)
            with TestClient(create_app(settings)) as client:
                self.assertEqual(client.get("/api/health").status_code, 200)
                self.assertEqual(client.get("/api/concepts").json(), {"items": []})
        _, headers = self.account()
        with connect(self.settings.database_url) as db:
            db.execute(
                "INSERT INTO concepts VALUES ('empty','Empty','demo','vocabulary',4,NULL,99)"
            )
        try:
            response = self.client.post(
                "/api/assessments", json={"concept_id": "empty"}, headers=headers
            )
            self.assertEqual(response.status_code, 409)
        finally:
            with connect(self.settings.database_url) as db:
                db.execute("DELETE FROM concepts WHERE id='empty'")

    def test_invalid_configuration_fails_closed(self):
        for database_url in ["", "not-a-postgresql-connection", "postgresql://localhost"]:
            with self.assertRaises(ValueError):
                Settings(database_url, "s" * 48)
        for secret in ["", "short", "CHANGE_ME" * 8]:
            with self.assertRaises(ValueError):
                Settings("postgresql://localhost/unused", secret)
        with self.assertRaises(ValueError):
            Settings("postgresql://localhost/unused", "s" * 48, {"a": "k" * 40, "b": "k" * 40})


if __name__ == "__main__":
    unittest.main()
