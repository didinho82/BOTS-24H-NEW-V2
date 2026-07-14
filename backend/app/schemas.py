from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserCreate(BaseModel):
    email: EmailStr
    name: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    name: str
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class BotBase(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    description: str = Field(default="", max_length=500)


class BotCreate(BotBase):
    token: str = Field(default="", max_length=255)
    script: str | None = None


class BotUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=500)
    token: str | None = Field(default=None, max_length=255)
    script: str | None = None


class BotOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str
    script: str
    status: str
    has_token: bool
    created_at: datetime
    updated_at: datetime


class BotSummary(BaseModel):
    id: int
    name: str
    description: str
    status: str
    has_token: bool
    updated_at: datetime


class LogsOut(BaseModel):
    bot_id: int
    status: str
    logs: str
