"""Harness that executes a user-authored bot script.

It is launched as a separate process by the backend. The bot token is passed
through the BOTFORGE_TOKEN environment variable and exposed to the user script
as the global ``BOT_TOKEN`` so the token never has to live in the code itself.

Usage: python run_bot.py /path/to/script.py
"""
import os
import runpy
import sys


def main() -> int:
    if len(sys.argv) < 2:
        print("run_bot.py: missing script path", file=sys.stderr, flush=True)
        return 2

    script_path = sys.argv[1]
    token = os.environ.get("BOTFORGE_TOKEN", "")
    if not token:
        print(
            "run_bot.py: nenhum token configurado para este bot.",
            file=sys.stderr,
            flush=True,
        )
        return 3

    # Line-buffered, unbuffered-ish output so logs stream to the log file.
    sys.stdout.reconfigure(line_buffering=True)
    sys.stderr.reconfigure(line_buffering=True)

    init_globals = {"BOT_TOKEN": token, "__name__": "__main__"}
    try:
        runpy.run_path(script_path, init_globals=init_globals, run_name="__main__")
    except KeyboardInterrupt:
        print("Bot interrompido.", flush=True)
        return 0
    except Exception as exc:  # noqa: BLE001 - surface any user error in logs
        import traceback

        print("Erro ao executar o bot:", file=sys.stderr, flush=True)
        traceback.print_exc()
        print(f"{type(exc).__name__}: {exc}", file=sys.stderr, flush=True)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
