import json
import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv
from psycopg import ProgrammingError
from psycopg.conninfo import conninfo_to_dict


@dataclass(frozen=True)
class Settings:
    database_url: str
    jwt_secret: str
    partner_keys: dict[str, str] = field(default_factory=dict)
    token_minutes: int = 60
    allowed_origins: tuple[str, ...] = ()

    gemini_api_key: str = field(default="", repr=False)
    gemini_model: str = "gemini-3.1-flash-lite"

    def __post_init__(self):
        if not self.database_url:
            raise ValueError("DATABASE_URL wajib diisi dengan koneksi PostgreSQL.")
        try:
            params: dict[str, str] = conninfo_to_dict(self.database_url)
        except ProgrammingError:
            raise ValueError("DATABASE_URL harus berupa koneksi PostgreSQL yang valid.") from None
        if not params.get("dbname"):
            raise ValueError("DATABASE_URL harus menyertakan nama database PostgreSQL.")
        if len(self.jwt_secret) < 32 or self.jwt_secret.startswith("CHANGE_ME"):
            raise ValueError("JWT_SECRET harus berupa rahasia acak, minimal 32 karakter.")
        if self.token_minutes < 1:
            raise ValueError("TOKEN_MINUTES harus lebih besar dari nol.")
        if not isinstance(self.partner_keys, dict):
            raise ValueError("PARTNER_API_KEYS harus berupa objek JSON.")
        keys = list(self.partner_keys.values())
        if any(
            not isinstance(name, str)
            or not name
            or not isinstance(key, str)
            or len(key) < 32
            or key.startswith("CHANGE_ME")
            for name, key in self.partner_keys.items()
        ) or len(set(keys)) != len(keys):
            raise ValueError("Setiap kelompok mitra memerlukan API key unik, minimal 32 karakter.")

    @classmethod
    def from_env(cls):
        load_dotenv(Path(__file__).resolve().parents[2] / ".env")
        return cls(
            database_url=os.getenv("DATABASE_URL", ""),
            jwt_secret=os.getenv("JWT_SECRET", ""),
            partner_keys=json.loads(os.getenv("PARTNER_API_KEYS", "{}")),
            token_minutes=int(os.getenv("TOKEN_MINUTES", "60")),
            gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip(),
            gemini_model=os.getenv("GEMINI_MODEL") or "gemini-3.1-flash-lite",
            allowed_origins=tuple(
                origin.strip()
                for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
                if origin.strip()
            ),
        )
