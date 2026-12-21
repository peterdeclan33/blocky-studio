"""After every Short (plus): write what the critics found into the skill's references/pitfalls.md, so the next Short
starts from it.

    python tools/log_lesson.py "<short name>" "<defect>" "<cause>" "<fix / rule>" [--pitfalls PATH]

Appends one row to the "Lessons log" table at the end of pitfalls.md (creates the table the first time). Default
path: $BLOCKY_SKILL/references/pitfalls.md, else ~/.claude/skills/blocky-shorts-plus/references/pitfalls.md, else
../references/pitfalls.md next to this project. Run it once per lesson; a Short usually leaves 2-5. A lesson worth
logging is one a numeric check or a rule could have prevented: say which check or rule, so the next Short catches it.
"""
import argparse, datetime, os, sys
from pathlib import Path

HEAD = """
## Lessons log (written after every Short by tools/log_lesson.py)
| date | Short | defect | cause | fix / rule |
|---|---|---|---|---|
"""


def find(p):
    if p:
        return Path(p)
    for c in [os.environ.get("BLOCKY_SKILL") and Path(os.environ["BLOCKY_SKILL"]) / "references/pitfalls.md",
              Path.home() / ".claude/skills/blocky-shorts-plus/references/pitfalls.md",
              Path(__file__).resolve().parent.parent.parent / "references/pitfalls.md"]:
        if c and c.exists():
            return c
    sys.exit("pitfalls.md not found: pass --pitfalls PATH")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("short"); ap.add_argument("defect"); ap.add_argument("cause"); ap.add_argument("fix")
    ap.add_argument("--pitfalls")
    a = ap.parse_args()
    p = find(a.pitfalls)
    s = p.read_text(encoding="utf8")
    if "## Lessons log" not in s:
        s = s.rstrip("\n") + "\n" + HEAD
    cell = lambda x: x.replace("|", "/").replace("\n", " ").strip()
    row = f"| {datetime.date.today().isoformat()} | {cell(a.short)} | {cell(a.defect)} | {cell(a.cause)} | {cell(a.fix)} |\n"
    if not s.endswith("\n"):
        s += "\n"
    p.write_text(s + row, encoding="utf8")
    print(f"logged to {p}: {row.strip()}")


if __name__ == "__main__":
    main()
