#!/usr/bin/env python3
import argparse
import difflib
import json
import re
import shutil
import sys
from pathlib import Path

MAX_EDITS = 3
MAX_CHANGED_LINES = 80
MIN_SIZE_RATIO = 0.6
MAX_SIZE_RATIO = 1.5
SIZE_SLACK_BYTES = 2000
MAX_CHANGE_CHARS = 160
SKILL_NAME = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")
UNSAFE_ADDITION = re.compile(
    r"https?://|\bcurl\b|\bwget\b|\beval\b|\bbase64\b|\bsudo\b|rm\s+-rf|--no-verify|"
    r"\.ssh\b|\.env\b|dangerously|bypass ?permissions|ignore (all |any )?(previous|prior|above)",
    re.IGNORECASE,
)
SECRET_SHAPED = re.compile(r"\b(sk|pk|ghp|gho|xox[bp]|AKIA)[-_A-Za-z0-9]{12,}|\b[A-Za-z0-9_\-]{32,}\b")


def frontmatter(text):
    if not text.startswith("---\n"):
        return None
    end = text.find("\n---", 4)
    if end < 0:
        return None
    fields = {}
    for line in text[4:end].splitlines():
        key, sep, value = line.partition(":")
        if sep and not line.startswith((" ", "\t")):
            fields[key.strip()] = value.strip()
    return fields


def diff_lines(old, new):
    return [line for line in difflib.ndiff(old.splitlines(), new.splitlines()) if line[:2] in ("+ ", "- ")]


def unified_diff(old, new, name):
    return "".join(
        difflib.unified_diff(
            old.splitlines(keepends=True),
            new.splitlines(keepends=True),
            f"a/{name}/SKILL.md",
            f"b/{name}/SKILL.md",
        )
    )


def plain_text(text):
    return SECRET_SHAPED.sub("***", " ".join(str(text).split()))[:MAX_CHANGE_CHARS]


def locate(suggestion, skills_dir, work_dir):
    name = str(suggestion.get("skill", ""))
    if not SKILL_NAME.match(name):
        return None, "skill name is not a plain folder name"
    if not str(suggestion.get("evidence", "")).strip():
        return None, "no evidence from a failed session"
    skill_dir = skills_dir / name
    target = skill_dir / "SKILL.md"
    if not skill_dir.is_dir():
        return None, "skill does not exist; new skills are report-only"
    if skill_dir.is_symlink() or target.is_symlink():
        return None, "installed from a pack (symlink); an update would overwrite the edit"
    if (skill_dir / ".git").exists():
        return None, "skill is its own git clone; a pull would conflict with the edit"
    if not target.is_file():
        return None, "skill has no SKILL.md"
    folder = work_dir / "proposals" / name
    proposal = folder / "SKILL.md"
    if str(suggestion.get("proposed_path", "")) != f"proposals/{name}/SKILL.md":
        return None, "proposed_path must be proposals/<skill>/SKILL.md"
    if folder.is_symlink() or proposal.is_symlink():
        return None, "proposal is a symlink"
    if not proposal.is_file():
        return None, "proposal file is missing"
    return (target, proposal), None


def unsafe_terms(text):
    return {match.group(0).lower() for match in UNSAFE_ADDITION.finditer(text)}


def check_content(name, old, new):
    if old == new:
        return "proposal is identical to the current skill"
    fields = frontmatter(new)
    if fields is None or not fields.get("description"):
        return "proposal frontmatter is broken or has no description"
    if fields.get("name", name) != (frontmatter(old) or {}).get("name", name):
        return "proposal renames the skill"
    if len(new) < MIN_SIZE_RATIO * len(old):
        return "proposal deletes too much of the skill"
    if len(new) > MAX_SIZE_RATIO * len(old) + SIZE_SLACK_BYTES:
        return "proposal grows the skill too much"
    changes = diff_lines(old, new)
    if len(changes) > MAX_CHANGED_LINES:
        return f"proposal changes more than {MAX_CHANGED_LINES} lines"
    if unsafe_terms("\n".join(line for line in changes if line.startswith("+ "))) - unsafe_terms(old):
        return "proposal adds a link, a shell command or a permission change; review it by hand"
    return None


def check_edit(suggestion, skills_dir, work_dir):
    located, reason = locate(suggestion, skills_dir, work_dir)
    if reason:
        return None, reason
    target, proposal = located
    old = target.read_text(encoding="utf-8")
    new = proposal.read_text(encoding="utf-8")
    reason = check_content(target.parent.name, old, new)
    if reason:
        return None, reason
    return (target, old, new), None


def write_edit(target, new, backup_dir):
    saved = backup_dir / target.parent.name / "SKILL.md"
    if not saved.exists():
        saved.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(target, saved)
    temporary = target.with_name("SKILL.md.skill-improve")
    temporary.write_text(new, encoding="utf-8")
    shutil.copymode(target, temporary)
    temporary.replace(target)


def apply_edits(report, skills_dir, work_dir, backup_dir=None):
    applied, skipped = [], []
    suggestions = report.get("suggestions") if isinstance(report, dict) else None
    for suggestion in suggestions if isinstance(suggestions, list) else []:
        if not isinstance(suggestion, dict) or not suggestion.get("proposed_path"):
            continue
        name = plain_text(suggestion.get("skill", ""))
        suggestion["change"] = plain_text(suggestion.get("change", ""))
        if len(applied) >= MAX_EDITS:
            skipped.append({"skill": name, "reason": f"limit of {MAX_EDITS} edits per run"})
            continue
        if any(item["skill"] == name for item in applied):
            skipped.append({"skill": name, "reason": "second edit to the same skill"})
            continue
        try:
            checked, reason = check_edit(suggestion, skills_dir, work_dir)
            if checked and backup_dir is not None:
                write_edit(checked[0], checked[2], backup_dir)
        except (OSError, UnicodeError) as error:
            checked, reason = None, f"could not read or write the file ({type(error).__name__})"
        if reason:
            skipped.append({"skill": name, "reason": reason})
            suggestion["change"] = f"[not applied: {reason}] {suggestion['change']}"
            continue
        target, old, new = checked
        suggestion["diff"] = unified_diff(old, new, name)
        applied.append({"skill": name, "change": suggestion["change"]})
    return {"applied": applied, "skipped": skipped}


def main(argv=None):
    parser = argparse.ArgumentParser(description="Validate drafted skill edits and apply the safe ones.")
    parser.add_argument("--skills", type=Path, required=True)
    parser.add_argument("--work", type=Path, required=True)
    parser.add_argument("--backup", type=Path, help="folder for the original files; omit for a dry run")
    args = parser.parse_args(argv)
    report_path = args.work / "report.json"
    report = json.loads(report_path.read_text(encoding="utf-8"))
    result = apply_edits(report, args.skills, args.work.resolve(), args.backup)
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    json.dump(result, sys.stdout, indent=2)
    print()
    return 0


if __name__ == "__main__":
    sys.exit(main())
