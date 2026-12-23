import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import jwt
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from pydantic import BaseModel, Field
from pwdlib import PasswordHash
from sqlalchemy import Boolean, DateTime, Integer, String, create_engine, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR.parent / ".env")

SECRET_KEY = os.getenv("JWT_SECRET_KEY")
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")

if not SECRET_KEY or len(SECRET_KEY) < 32:
    raise RuntimeError("JWT_SECRET_KEY must be configured as an environment variable.")

ALGORITHM = "HS256"
ACCESS_TOKEN_MINUTES = 60

DATABASE_URL = os.getenv("AUTH_DATABASE_URL", f"sqlite:///{BASE_DIR / 'auth.db'}")
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite:") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
password_hash = PasswordHash.recommended()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")
router = APIRouter(prefix="/auth", tags=["Authentication"])


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str | None] = mapped_column(String(255), nullable=True)
    google_sub: Mapped[str | None] = mapped_column(String(255), unique=True, nullable=True)
    role: Mapped[str] = mapped_column(String(30), default="user", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )


Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=10, max_length=128)


class LoginRequest(BaseModel):
    email: str
    password: str


class GoogleLoginRequest(BaseModel):
    credential: str


def normalize_email(email: str) -> str:
    return email.strip().lower()


def create_access_token(user: User) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user.id),
        "email": user.email,
        "role": user.role,
        "iat": now,
        "exp": now + timedelta(minutes=ACCESS_TOKEN_MINUTES),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def user_response(user: User) -> dict:
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "is_active": user.is_active,
    }


def authenticate_google(credential: str) -> dict:
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=503,
            detail="Google sign-in has not been configured yet."
        )

    try:
        identity = id_token.verify_oauth2_token(
            credential,
            google_requests.Request(),
            GOOGLE_CLIENT_ID
        )
        if not identity.get("email_verified"):
            raise ValueError("Google email is not verified.")
        return identity
    except Exception:
        raise HTTPException(status_code=401, detail="Google authentication failed.")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    credentials_error = HTTPException(
        status_code=401,
        detail="Invalid or expired authentication token.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = int(payload.get("sub"))
    except (jwt.InvalidTokenError, TypeError, ValueError):
        raise credentials_error

    user = db.get(User, user_id)
    if not user or not user.is_active:
        raise credentials_error

    return user


@router.post("/register", status_code=201)
def register(data: RegisterRequest, db: Session = Depends(get_db)):
    email = normalize_email(data.email)

    if "@" not in email or "." not in email.rsplit("@", 1)[-1]:
        raise HTTPException(status_code=422, detail="Please provide a valid email address.")

    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    existing_users = db.scalar(select(func.count()).select_from(User)) or 0

    user = User(
        full_name=data.full_name.strip(),
        email=email,
        hashed_password=password_hash.hash(data.password),
        role="admin" if existing_users == 0 else "user",
    )

    db.add(user)
    try:
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise HTTPException(status_code=409, detail="Account could not be created. Please try again.")

    return {
        "message": "Account created successfully.",
        "access_token": create_access_token(user),
        "token_type": "bearer",
        "user": user_response(user),
    }


@router.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    email = normalize_email(data.email)
    user = db.scalar(select(User).where(User.email == email))

    if not user or not user.hashed_password or not password_hash.verify(
        data.password, user.hashed_password
    ):
        raise HTTPException(status_code=401, detail="Incorrect email or password.")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="This account is currently disabled.")

    return {
        "message": "Login successful.",
        "access_token": create_access_token(user),
        "token_type": "bearer",
        "user": user_response(user),
    }


@router.post("/google")
def google_login(data: GoogleLoginRequest, db: Session = Depends(get_db)):
    identity = authenticate_google(data.credential)
    email = normalize_email(identity["email"])
    google_sub = identity["sub"]

    user = db.scalar(select(User).where(User.google_sub == google_sub))

    if not user:
        user = db.scalar(select(User).where(User.email == email))

        if user:
            if user.google_sub and user.google_sub != google_sub:
                raise HTTPException(
                    status_code=409,
                    detail="This email is linked to another Google account."
                )
            user.google_sub = google_sub
        else:
            existing_users = db.scalar(select(func.count()).select_from(User)) or 0
            user = User(
                full_name=identity.get("name") or email.split("@")[0],
                email=email,
                google_sub=google_sub,
                role="admin" if existing_users == 0 else "user",
            )
            db.add(user)

        try:
            db.commit()
            db.refresh(user)
        except Exception:
            db.rollback()
            raise HTTPException(status_code=409, detail="Google account could not be registered.")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="This account is currently disabled.")

    return {
        "message": "Google authentication successful.",
        "access_token": create_access_token(user),
        "token_type": "bearer",
        "user": user_response(user),
    }


@router.get("/me")
def get_profile(user: User = Depends(get_current_user)):
    return {"user": user_response(user)}
