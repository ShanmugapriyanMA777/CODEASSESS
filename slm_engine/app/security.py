"""
Shared FastAPI Authentication, Role-Based Access Control & Rate Limiting
for CodeAssess-SLM (Core + Whiteboard Video System).
"""

from __future__ import annotations

import collections
import os
import time
from typing import Dict, Optional

import jwt
from fastapi import Depends, Header, HTTPException
from pydantic import BaseModel

from slm_engine.config import settings

_RATE_BUCKETS: Dict[str, collections.deque] = collections.defaultdict(collections.deque)


class AuthUser(BaseModel):
    user_id: str
    email: str = ""
    role: str = "STUDENT"


def _verify_supabase_bearer(token: str) -> Optional[AuthUser]:
    """Fallback verification for Supabase-issued JWTs via /auth/v1/user when HS256 secret differs."""
    supa_url = os.getenv("SUPABASE_URL", "").rstrip("/")
    supa_anon = os.getenv("SUPABASE_ANON_KEY", "")
    if not supa_url or not supa_anon or "YOUR_" in supa_url:
        return None
    try:
        import urllib.request
        import json

        req = urllib.request.Request(
            f"{supa_url}/auth/v1/user",
            headers={"Authorization": f"Bearer {token}", "apikey": supa_anon},
            method="GET",
        )
        with urllib.request.urlopen(req, timeout=3.0) as resp:
            if resp.status != 200:
                return None
            data = json.loads(resp.read().decode("utf-8"))
            uid = str(data.get("id") or "")
            if not uid:
                return None
            meta = data.get("user_metadata") or data.get("app_metadata") or {}
            role = str(meta.get("role") or "STUDENT").upper()
            return AuthUser(user_id=uid, email=str(data.get("email") or ""), role=role)
    except Exception:
        return None


def get_current_user(
    authorization: Optional[str] = Header(default=None),
    x_internal_key: Optional[str] = Header(default=None),
    x_user_id: Optional[str] = Header(default=None),
    x_user_role: Optional[str] = Header(default=None),
) -> AuthUser:
    if x_internal_key and x_internal_key == settings.service_api_key and x_user_id:
        role_val = (x_user_role or "STUDENT").strip().upper() or "STUDENT"
        return AuthUser(user_id=x_user_id, role=role_val)

    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1].strip()
        try:
            payload = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
            uid = str(payload.get("id") or payload.get("sub") or "")
            if not uid:
                raise HTTPException(status_code=401, detail="Invalid token payload: missing user id.")
            return AuthUser(
                user_id=uid,
                email=str(payload.get("email") or ""),
                role=str(payload.get("role") or "STUDENT").upper(),
            )
        except jwt.PyJWTError as exc:
            supa_user = _verify_supabase_bearer(token)
            if supa_user is not None:
                return supa_user
            raise HTTPException(status_code=401, detail=f"Invalid or expired JWT: {exc}")

    if settings.allow_anonymous_dev:
        return AuthUser(user_id="dev-local-user", role="STUDENT")

    raise HTTPException(status_code=401, detail="Authentication required (Bearer JWT or internal service key).")


def require_admin(user: AuthUser = Depends(get_current_user)) -> AuthUser:
    if user.role.upper() not in {"ADMIN", "FACULTY"}:
        raise HTTPException(status_code=403, detail="Admin or Faculty privileges required.")
    return user


def enforce_rate_limit(user: AuthUser = Depends(get_current_user)) -> AuthUser:
    now = time.time()
    q = _RATE_BUCKETS[user.user_id]
    while q and now - q[0] > 60.0:
        q.popleft()
    if len(q) >= settings.rate_limit_per_min:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Please wait a minute before retrying.")
    q.append(now)
    return user
