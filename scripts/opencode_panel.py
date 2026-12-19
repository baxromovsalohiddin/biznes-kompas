#!/usr/bin/env python3
"""Real-time OpenCode session panel — shows model, current tool, working dir, git status.
Run in a separate terminal:  python scripts/opencode_panel.py
Requires: pip install rich psutil
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

try:
    from rich.console import Console
    from rich.layout import Layout
    from rich.live import Live
    from rich.panel import Panel
    from rich.table import Table
    from rich.text import Text
except ImportError:
    print("Install deps: pip install rich psutil", file=sys.stderr)
    sys.exit(1)

try:
    import psutil
except ImportError:
    psutil = None

ROOT = Path(__file__).resolve().parents[1]
SESSION_FILE = Path.home() / ".config" / "opencode" / "session.json"


def get_git_status() -> dict[str, str]:
    try:
        branch = subprocess.check_output(
            ["git", "branch", "--show-current"], cwd=ROOT, text=True
        ).strip()
        status = subprocess.check_output(
            ["git", "status", "--short"], cwd=ROOT, text=True
        ).strip()
        last_commit = subprocess.check_output(
            ["git", "log", "-1", "--oneline"], cwd=ROOT, text=True
        ).strip()
        return {"branch": branch, "status": status or "clean", "last_commit": last_commit}
    except Exception:
        return {"branch": "?", "status": "?", "last_commit": "?"}


def get_opencode_session() -> dict[str, Any]:
    if not SESSION_FILE.exists():
        return {}
    try:
        return json.loads(SESSION_FILE.read_text())
    except Exception:
        return {}


def get_model_name() -> str:
    # Fallback: check env or CLAUDE.md
    env_model = os.getenv("OPENCODE_MODEL") or os.getenv("MODEL")
    if env_model:
        return env_model
    # Parse CLAUDE.md
    claude_md = ROOT / "CLAUDE.md"
    if claude_md.exists():
        for line in claude_md.read_text().splitlines():
            if line.strip().startswith("Model ID:"):
                return line.split(":", 1)[1].strip()
    return "unknown"


def get_current_tool_calls(session: dict) -> list[dict]:
    """Extract recent tool calls from session history."""
    calls = []
    for msg in session.get("messages", [])[-20:]:
        if msg.get("role") == "assistant" and "tool_calls" in msg:
            for tc in msg["tool_calls"]:
                calls.append({
                    "tool": tc.get("function", {}).get("name", "?"),
                    "args": tc.get("function", {}).get("arguments", "{}")[:120],
                    "time": msg.get("timestamp", ""),
                })
    return calls[-5:]


def build_layout() -> Layout:
    layout = Layout()
    layout.split_column(
        Layout(name="header", size=3),
        Layout(name="body"),
        Layout(name="footer", size=4),
    )
    layout["body"].split_row(
        Layout(name="left", ratio=2),
        Layout(name="right", ratio=1),
    )
    return layout


def render_header() -> Panel:
    git = get_git_status()
    model = get_model_name()
    txt = Text()
    txt.append("🤖 OpenCode Panel  ", style="bold cyan")
    txt.append(f"Model: {model}  ", style="green")
    txt.append(f"Branch: {git['branch']}  ", style="yellow")
    txt.append(f"Status: {git['status']}  ", style="magenta")
    txt.append(f"Last: {git['last_commit'][:50]}", style="dim")
    return Panel(txt, title="Session", border_style="cyan")


def render_left(session: dict) -> Panel:
    table = Table(show_header=True, header_style="bold")
    table.add_column("Time", style="dim", width=10)
    table.add_column("Tool", style="cyan", width=28)
    table.add_column("Args", style="white", overflow="fold")

    calls = get_current_tool_calls(session)
    if not calls:
        table.add_row("—", "No recent tool calls", "")
    for c in calls:
        t = c["time"][-8:] if c["time"] else "?"
        table.add_row(t, c["tool"], c["args"])

    return Panel(table, title="Recent Tool Calls", border_style="green")


def render_right(session: dict) -> Panel:
    info = []
    info.append(f"📁 CWD: {ROOT}")
    info.append(f"🆔 Session: {session.get('id', '?')[:12]}")
    info.append(f"👤 Agent: {session.get('agent', 'default')}")
    info.append(f"🧠 Model: {get_model_name()}")
    if psutil:
        p = psutil.Process()
        info.append(f"💾 RAM: {p.memory_info().rss / 1e6:.0f} MB")
        info.append(f"⚡ CPU: {p.cpu_percent()}%")
    info.append("")
    info.append("💡 Tips:")
    info.append("  • Pull before edit: git pull")
    info.append("  • Small commits, push often")
    info.append("  • Update CLAUDE.md / DECISIONS.md")
    return Panel("\n".join(info), title="Context", border_style="blue")


def render_footer() -> Panel:
    return Panel(
        "[dim]Ctrl+C to exit  •  Runs every 2s  •  Data from ~/.config/opencode/session.json[/dim]",
        border_style="dim",
    )


def main() -> None:
    console = Console()
    layout = build_layout()

    with Live(layout, console=console, refresh_per_second=0.5, screen=True) as live:
        while True:
            session = get_opencode_session()
            layout["header"].update(render_header())
            layout["left"].update(render_left(session))
            layout["right"].update(render_right(session))
            layout["footer"].update(render_footer())
            time.sleep(2)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass