import logging
import time
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path
from typing import cast

import psycopg
from psycopg.conninfo import conninfo_to_dict
from psycopg.rows import RowFactory, dict_row

DatabaseValue = str | int | float | bool | None
DatabaseRow = dict[str, DatabaseValue]
DatabaseConnection = psycopg.Connection[DatabaseRow]

SCHEMA: str = Path(__file__).with_name("schema.sql").read_text(encoding="utf-8")
logger: logging.Logger = logging.getLogger(__name__)


def _open_connection(database_url: str) -> DatabaseConnection:
    """Retry connection failures only; never replay a partially executed transaction."""
    params: dict[str, str] = conninfo_to_dict(database_url)
    for attempt in range(1, 4):
        try:
            return psycopg.connect(
                database_url,
                row_factory=cast(RowFactory[DatabaseRow], dict_row),
                connect_timeout=5,
            )
        except psycopg.OperationalError as error:
            logger.warning(
                "PostgreSQL connection failed",
                extra={
                    "attempt": attempt,
                    "database_host": params.get("host"),
                    "database_name": params.get("dbname"),
                    "error": str(error),
                },
            )
            if attempt == 3:
                raise
            time.sleep(0.2 * attempt)
    raise RuntimeError("PostgreSQL connection attempts exhausted.")


@contextmanager
def connect(database_url: str) -> Iterator[DatabaseConnection]:
    """Commit successful operations, roll back failures, and always close the connection."""
    with _open_connection(database_url) as connection:
        yield connection


def initialize(database_url: str) -> None:
    """Create version-one tables atomically, serializing concurrent application startups."""
    with connect(database_url) as db:
        db.execute("SELECT pg_advisory_xact_lock(18224122, 1)")
        db.execute("CREATE TABLE IF NOT EXISTS schema_version (version INTEGER PRIMARY KEY)")
        versions: list[DatabaseValue] = [
            row["version"] for row in db.execute("SELECT version FROM schema_version")
        ]
        if versions not in ([], [1]):
            raise RuntimeError("Versi database tidak didukung; gunakan migrasi yang sesuai.")
        db.execute(SCHEMA, prepare=False)
        db.execute("INSERT INTO schema_version VALUES (1) ON CONFLICT (version) DO NOTHING")
