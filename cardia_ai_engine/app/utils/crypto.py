from cryptography.fernet import Fernet
import os
import json
from pathlib import Path
from typing import Any, Optional
from app.utils.logger import log_info

KEY_PATH = Path("app/core/fernet.key")


def _load_or_create_key() -> bytes:
    env_key = os.environ.get("CARDIA_FERNET_KEY")
    if env_key:
        return env_key.encode()
    if KEY_PATH.exists():
        return KEY_PATH.read_bytes()
    KEY_PATH.parent.mkdir(parents=True, exist_ok=True)
    key = Fernet.generate_key()
    KEY_PATH.write_bytes(key)
    log_info("CRYPTO", f"Generated new Fernet key at {KEY_PATH}")
    return key


def get_fernet() -> Fernet:
    key = _load_or_create_key()
    return Fernet(key)


def encrypt_bytes(b: bytes) -> bytes:
    return get_fernet().encrypt(b)


def decrypt_bytes(b: bytes) -> bytes:
    return get_fernet().decrypt(b)


def read_json_file(path: Path) -> Optional[Any]:
    if not path.exists():
        return None
    try:
        text = path.read_text()
        return json.loads(text)
    except Exception:
        try:
            b = path.read_bytes()
            dec = decrypt_bytes(b)
            return json.loads(dec.decode("utf-8"))
        except Exception:
            return None


def write_json_file(obj: Any, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    plain = json.dumps(obj, indent=2).encode("utf-8")
    enc = encrypt_bytes(plain)
    path.write_bytes(enc)
    log_info("CRYPTO", f"Encrypted and wrote {path}")
