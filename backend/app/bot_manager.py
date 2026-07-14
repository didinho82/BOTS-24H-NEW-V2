"""Manages the lifecycle of user bot processes.

Each bot is a separate OS process running the ``run_bot.py`` harness. The user's
Python script is written to disk, and its stdout/stderr are captured to a per-bot
log file that the frontend can poll.
"""
import os
import signal
import subprocess
import sys
from pathlib import Path

from .config import BOTS_DIR, LOGS_DIR
from .models import Bot

RUNNER = Path(__file__).resolve().parent.parent / "runner" / "run_bot.py"


def _script_path(bot_id: int) -> Path:
    return BOTS_DIR / f"bot_{bot_id}.py"


def _log_path(bot_id: int) -> Path:
    return LOGS_DIR / f"bot_{bot_id}.log"


def write_script(bot_id: int, script: str) -> Path:
    path = _script_path(bot_id)
    path.write_text(script, encoding="utf-8")
    return path


def _is_alive(pid: int | None) -> bool:
    if not pid:
        return False
    try:
        os.kill(pid, 0)
    except OSError:
        return False
    return True


def is_running(bot: Bot) -> bool:
    return _is_alive(bot.pid)


class BotManager:
    """Starts, stops and inspects bot processes."""

    def start(self, bot: Bot) -> int:
        if is_running(bot):
            return bot.pid  # type: ignore[return-value]

        if not bot.token:
            raise ValueError("Configure o token do bot antes de inicia-lo.")

        script_path = write_script(bot.id, bot.script)
        log_path = _log_path(bot.id)

        env = os.environ.copy()
        env["BOTFORGE_TOKEN"] = bot.token
        env["PYTHONUNBUFFERED"] = "1"

        # Truncate the log for a fresh run.
        log_file = open(log_path, "w", encoding="utf-8")  # noqa: SIM115
        process = subprocess.Popen(
            [sys.executable, str(RUNNER), str(script_path)],
            stdout=log_file,
            stderr=subprocess.STDOUT,
            env=env,
            start_new_session=True,  # own process group so we can signal children
            cwd=str(BOTS_DIR),
        )
        return process.pid

    def stop(self, bot: Bot) -> None:
        pid = bot.pid
        if not _is_alive(pid):
            return
        try:
            # Kill the whole process group started with start_new_session=True.
            os.killpg(os.getpgid(pid), signal.SIGTERM)  # type: ignore[arg-type]
        except OSError:
            try:
                os.kill(pid, signal.SIGTERM)  # type: ignore[arg-type]
            except OSError:
                pass

    def read_logs(self, bot_id: int, max_bytes: int = 40_000) -> str:
        path = _log_path(bot_id)
        if not path.exists():
            return ""
        data = path.read_bytes()
        if len(data) > max_bytes:
            data = data[-max_bytes:]
        return data.decode("utf-8", errors="replace")

    def refresh_status(self, bot: Bot) -> str:
        """Reconcile the stored status with reality (process may have died)."""
        if bot.status == "running" and not is_running(bot):
            return "error" if self._exited_with_error(bot.id) else "stopped"
        return bot.status

    def _exited_with_error(self, bot_id: int) -> bool:
        logs = self.read_logs(bot_id, max_bytes=4_000).lower()
        return "erro ao executar" in logs or "traceback (most recent call last)" in logs


manager = BotManager()
