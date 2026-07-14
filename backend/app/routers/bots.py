from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..bot_manager import is_running, manager
from ..database import get_db
from ..models import DEFAULT_SCRIPT, Bot, User
from ..schemas import (
    BotCreate,
    BotOut,
    BotSummary,
    BotUpdate,
    LogsOut,
)

router = APIRouter(prefix="/api/bots", tags=["bots"])


def _get_owned_bot(bot_id: int, user: User, db: Session) -> Bot:
    bot = db.get(Bot, bot_id)
    if not bot or bot.owner_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Bot nao encontrado."
        )
    return bot


def _sync_status(bot: Bot, db: Session) -> Bot:
    new_status = manager.refresh_status(bot)
    if new_status != bot.status:
        bot.status = new_status
        if not is_running(bot):
            bot.pid = None
        db.commit()
        db.refresh(bot)
    return bot


def _to_out(bot: Bot) -> BotOut:
    return BotOut(
        id=bot.id,
        name=bot.name,
        description=bot.description,
        script=bot.script,
        status=bot.status,
        has_token=bool(bot.token),
        created_at=bot.created_at,
        updated_at=bot.updated_at,
    )


@router.get("", response_model=list[BotSummary])
def list_bots(
    user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> list[BotSummary]:
    bots = db.query(Bot).filter(Bot.owner_id == user.id).order_by(Bot.updated_at.desc()).all()
    result = []
    for bot in bots:
        _sync_status(bot, db)
        result.append(
            BotSummary(
                id=bot.id,
                name=bot.name,
                description=bot.description,
                status=bot.status,
                has_token=bool(bot.token),
                updated_at=bot.updated_at,
            )
        )
    return result


@router.post("", response_model=BotOut, status_code=status.HTTP_201_CREATED)
def create_bot(
    payload: BotCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BotOut:
    bot = Bot(
        owner_id=user.id,
        name=payload.name,
        description=payload.description,
        token=payload.token,
        script=payload.script or DEFAULT_SCRIPT,
    )
    db.add(bot)
    db.commit()
    db.refresh(bot)
    return _to_out(bot)


@router.get("/{bot_id}", response_model=BotOut)
def get_bot(
    bot_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BotOut:
    bot = _get_owned_bot(bot_id, user, db)
    _sync_status(bot, db)
    return _to_out(bot)


@router.patch("/{bot_id}", response_model=BotOut)
def update_bot(
    bot_id: int,
    payload: BotUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BotOut:
    bot = _get_owned_bot(bot_id, user, db)
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(bot, field, value)
    db.commit()
    db.refresh(bot)
    return _to_out(bot)


@router.delete("/{bot_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_bot(
    bot_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    bot = _get_owned_bot(bot_id, user, db)
    if is_running(bot):
        manager.stop(bot)
    db.delete(bot)
    db.commit()


@router.post("/{bot_id}/start", response_model=BotOut)
def start_bot(
    bot_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BotOut:
    bot = _get_owned_bot(bot_id, user, db)
    try:
        pid = manager.start(bot)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)
        ) from exc
    bot.pid = pid
    bot.status = "running"
    db.commit()
    db.refresh(bot)
    return _to_out(bot)


@router.post("/{bot_id}/stop", response_model=BotOut)
def stop_bot(
    bot_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BotOut:
    bot = _get_owned_bot(bot_id, user, db)
    manager.stop(bot)
    bot.status = "stopped"
    bot.pid = None
    db.commit()
    db.refresh(bot)
    return _to_out(bot)


@router.get("/{bot_id}/logs", response_model=LogsOut)
def bot_logs(
    bot_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> LogsOut:
    bot = _get_owned_bot(bot_id, user, db)
    _sync_status(bot, db)
    return LogsOut(bot_id=bot.id, status=bot.status, logs=manager.read_logs(bot.id))
