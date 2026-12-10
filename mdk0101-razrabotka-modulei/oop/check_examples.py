"""Проверка самостоятельных примеров HTML-справочника ООП.

Запуск: python3 mdk0101-razrabotka-modulei/oop/check_examples.py

По умолчанию у Python-примера есть самостоятельные варианты Go и Rust. Поле
example_languages позволяет указать языки для конкретной главы. Каждый пример
сопровождается точным блоком вывода. Python и Go выполняются всегда. Rust выполняется, когда
в PATH доступен rustc; без него пропуск явно печатается в отчёте.
"""
from __future__ import annotations

from html.parser import HTMLParser
import html
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile


LANGUAGES = ("py", "go", "rust")
LANG_ALIASES = {"python": "py", "py": "py", "go": "go", "rust": "rust"}


class Examples(HTMLParser):
    """Собирает кодовые фигуры, их язык, вывод и локальные ссылки."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.figures: list[dict[str, object]] = []
        self.current: dict[str, object] | None = None
        self.stack: list[dict[str, str]] = []
        self.pre_depth = 0
        self.ids: set[str] = set()
        self.links: list[str] = []

    def current_language(self) -> str | None:
        for attrs in reversed(self.stack):
            for value in (attrs.get("data-run"), attrs.get("data-lang")):
                if not value:
                    continue
                choices = [LANG_ALIASES.get(item) for item in value.split()]
                choices = [choice for choice in choices if choice]
                if len(choices) == 1:
                    return choices[0]
        return None

    def handle_starttag(self, tag: str, attrs_list: list[tuple[str, str | None]]):
        attrs = {name: value or "" for name, value in attrs_list}
        if "id" in attrs:
            if attrs["id"] in self.ids:
                raise ValueError(f"Повторный id: {attrs['id']}")
            self.ids.add(attrs["id"])
        if tag == "a" and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag in ("img", "script") and attrs.get("src"):
            self.links.append(attrs["src"])
        if tag == "link" and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag in ("source", "img") and attrs.get("srcset"):
            self.links.extend(part.strip().split()[0] for part in attrs["srcset"].split(",") if part.strip())

        self.stack.append(attrs)
        if tag == "figure":
            classes = attrs.get("class", "").split()
            self.current = {
                "class": classes,
                "language": self.current_language(),
                "text": "",
            }
        elif tag == "pre" and self.current is not None:
            self.pre_depth += 1

    def handle_endtag(self, tag: str):
        if tag == "pre" and self.current is not None:
            self.pre_depth -= 1
        elif tag == "figure" and self.current is not None:
            self.figures.append(self.current)
            self.current = None
        if self.stack:
            self.stack.pop()

    def handle_data(self, data: str):
        if self.pre_depth and self.current is not None:
            self.current["text"] = str(self.current["text"]) + data


def source_figures(parsed: Examples, language: str) -> list[dict[str, object]]:
    return [
        figure
        for figure in parsed.figures
        if "code" in figure["class"]
        and "code--out" not in figure["class"]
        and figure["language"] == language
    ]


def output_after(parsed: Examples, figure: dict[str, object]) -> dict[str, object] | None:
    index = parsed.figures.index(figure)
    for candidate in parsed.figures[index + 1:]:
        same_language = candidate["language"] in (None, figure["language"])
        if "code--out" in candidate["class"] and same_language:
            return candidate
        if "code" in candidate["class"] and "code--out" not in candidate["class"] and candidate["language"] == figure["language"]:
            return None
    return None


def run_example(language: str, source: str, folder: Path) -> tuple[bool, str, str]:
    """Возвращает успешность, stdout и stderr/описание сбоя."""
    suffix = {"py": ".py", "go": ".go", "rust": ".rs"}[language]
    source_path = folder / f"main{suffix}"
    source_path.write_text(source, encoding="utf-8")
    if language == "py":
        command = [sys.executable, "-I", str(source_path)]
    elif language == "go":
        command = ["go", "run", source_path.name]
    else:
        executable = folder / "main-rust"
        compiled = subprocess.run(
            ["rustc", source_path.name, "-o", executable.name],
            cwd=folder,
            capture_output=True,
            text=True,
            timeout=20,
        )
        if compiled.returncode:
            return False, "", compiled.stderr
        command = [str(executable)]
    try:
        result = subprocess.run(
            command,
            cwd=folder,
            capture_output=True,
            text=True,
            timeout=20,
        )
    except subprocess.TimeoutExpired:
        return False, "", "timeout"
    return result.returncode == 0 and not result.stderr, result.stdout, result.stderr


def main() -> bool:
    root = Path(__file__).resolve().parent
    pages: dict[Path, Examples] = {}
    failures = 0
    executed = {language: 0 for language in LANGUAGES}
    rust_available = shutil.which("rustc") is not None

    for path in sorted(root.rglob("*.html")):
        parsed = Examples()
        try:
            parsed.feed(path.read_text(encoding="utf-8"))
            parsed.close()
        except ValueError as error:
            print(f"FAIL {path.relative_to(root)}: {error}")
            failures += 1
        pages[path.resolve()] = parsed

    chapters = json.loads((root / "chapters.json").read_text(encoding="utf-8"))
    ready_pages = {
        (root / chapter["path"]).resolve(): chapter.get("example_languages", LANGUAGES)
        for chapter in chapters
        if chapter["status"] == "ready"
    }
    for chapter in chapters:
        path = (root / chapter["path"]).resolve()
        if chapter["status"] not in ("ready", "planned"):
            print(f'FAIL статус {chapter["number"]}: {chapter["status"]}')
            failures += 1
        elif chapter["status"] == "ready":
            languages = ready_pages[path]
            if "py" not in languages or any(language not in LANGUAGES for language in languages):
                print(f'FAIL языки главы {chapter["number"]}: {languages}')
                failures += 1
            if path not in pages:
                print(f'FAIL отсутствует готовая глава {chapter["number"]}')
                failures += 1
            else:
                required = {(root / "index.html").resolve(), path.parent.parent / "index.html"}
                linked = {(path.parent / link.split("#")[0]).resolve() for link in pages[path].links if "://" not in link}
                if not required <= linked:
                    print(f'FAIL навигация {chapter["number"]}: нет книги или модуля')
                    failures += 1

    with tempfile.TemporaryDirectory(prefix="oop-examples-") as folder_name:
        folder = Path(folder_name)
        for path, parsed in pages.items():
            if path not in ready_pages:
                continue
            counts = {language: len(source_figures(parsed, language)) for language in LANGUAGES}
            if counts["py"]:
                expected_counts = {
                    language: counts["py"] if language in ready_pages[path] else 0
                    for language in LANGUAGES
                }
                if counts != expected_counts:
                    print(f"FAIL {path.relative_to(root)}: ожидается {expected_counts}, получено {counts}")
                    failures += 1
                for language in LANGUAGES:
                    for number, figure in enumerate(source_figures(parsed, language), 1):
                        output = output_after(parsed, figure)
                        if output is None:
                            print(f"FAIL {path.relative_to(root)} {language} #{number}: нет следующего блока вывода того же языка")
                            failures += 1
                            continue
                        if language == "rust" and not rust_available:
                            continue
                        source = html.unescape(str(figure["text"]).strip())
                        expected = str(output["text"]).strip()
                        try:
                            ok, stdout, stderr = run_example(language, source, folder)
                        except subprocess.TimeoutExpired:
                            ok, stdout, stderr = False, "", "timeout"
                        executed[language] += 1
                        if not ok or stdout.strip() != expected:
                            print(
                                f"FAIL {path.relative_to(root)} {language} #{number}\n"
                                f"Ожидалось: {expected!r}\nПолучено: {stdout!r}\nstderr: {stderr}"
                            )
                            failures += 1
            elif any(counts.values()):
                print(f"FAIL {path.relative_to(root)}: есть варианты без исходных Python-примеров")
                failures += 1
            if any(counts.values()):
                print(f"{path.relative_to(root)}: Python={counts['py']}, Go={counts['go']}, Rust={counts['rust']}")

    for path, parsed in pages.items():
        for link in parsed.links:
            if "://" in link or link.startswith(("mailto:", "tel:")):
                continue
            target, _, fragment = link.partition("#")
            target = target.split("?", 1)[0]
            destination = (path.parent / target).resolve() if target else path
            if not destination.exists():
                print(f"FAIL ссылка {path.relative_to(root)} → {link}")
                failures += 1
            elif fragment and destination in pages and fragment not in pages[destination].ids:
                print(f"FAIL якорь {path.relative_to(root)} → {link}")
                failures += 1

    print(f"Rust: {'выполнен' if rust_available else 'ПРОПУЩЕН — rustc не найден'}")
    print(f"Итого: Python={executed['py']}, Go={executed['go']}, Rust={executed['rust']}; ошибок: {failures}")
    return bool(failures)


if __name__ == "__main__":
    raise SystemExit(main())
