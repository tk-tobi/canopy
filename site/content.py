"""Read the Markdown in content/ into plain objects.

The format is documented in the README. Anything malformed raises, naming the line,
so a typo in a content file fails the build instead of vanishing from a page.
"""

from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass, field
from pathlib import Path

CONTENT = Path(__file__).resolve().parents[1] / "content"

KINDS = {
    "read": "Read",
    "watch": "Watch",
    "do": "Practice",
    "course": "Course",
    "book": "Book",
    "ref": "Look up",
    "tool": "Tool",
}
CORE_CAP = 120  # A long course counts for this much when planning essentials only.

RESOURCE = re.compile(
    r"- \[(?P<title>.+?)\]\((?P<url>\S+?)\) by (?P<by>.+?) \| (?P<kind>\w+) (?P<mins>\d+)m(?P<paid> paid)? \| (?P<note>.+)"
)
HEADING = re.compile(r"(?P<id>[a-z0-9-]+): (?P<title>.+)")


def short_id(*parts: str) -> str:
    """A stable key for saved progress, so reordering content never unticks a box."""
    return hashlib.sha1("\0".join(parts).encode()).hexdigest()[:8]


@dataclass
class Resource:
    title: str
    url: str
    by: str
    kind: str
    mins: int
    paid: bool
    note: str
    core: bool = False

    @property
    def id(self) -> str:
        return short_id(self.url)


@dataclass
class Card:
    id: str
    question: str
    answer: str


@dataclass
class Topic:
    id: str
    title: str
    track: Track
    why: str = ""
    needs: list[str] = field(default_factory=list)
    can: list[str] = field(default_factory=list)
    resources: list[Resource] = field(default_factory=list)
    drill: str = ""
    drill_mins: int = 0
    cards: list[Card] = field(default_factory=list)
    labs: list[Lab] = field(default_factory=list)
    ccna: list[str] = field(default_factory=list)  # The exam objectives it covers, such as 2.1.

    @property
    def core_mins(self) -> int:
        return self.drill_mins + sum(min(r.mins, CORE_CAP) for r in self.resources if r.core)

    @property
    def all_mins(self) -> int:
        return self.drill_mins + sum(r.mins for r in self.resources) + sum(lab.mins for lab in self.labs)


@dataclass
class Quest:
    id: str
    title: str
    track: str = ""
    hours: int = 0
    uses: list[str] = field(default_factory=list)
    about: str = ""
    steps: list[str] = field(default_factory=list)
    done: str = ""
    stretch: str = ""


@dataclass
class Lab:
    id: str
    title: str
    topic: str
    mins: int
    kind: str  # python, sql or sim
    brief: str
    packages: list[str] = field(default_factory=list)
    code: dict[str, str] = field(default_factory=dict)


@dataclass
class Track:
    id: str
    title: str
    line: str = ""
    days: str = ""
    path: str = ""
    topics: list[Topic] = field(default_factory=list)
    quests: list[Quest] = field(default_factory=list)


def sections(text: str) -> list[tuple[str, list[str]]]:
    """Split a file at its `## ` headings. The first entry holds what comes before them."""
    parts = re.split(r"^## ", "\n" + text, flags=re.M)
    return [("", parts[0].strip().splitlines())] + [
        (part.splitlines()[0].strip(), part.splitlines()[1:]) for part in parts[1:]
    ]


def heading(text: str, where: str) -> tuple[str, str]:
    match = HEADING.fullmatch(text)
    if not match:
        raise ValueError(f"{where}: expected 'id: Title', found {text!r}")
    return match["id"], match["title"]


def split_list(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


def read_topic(title: str, lines: list[str], track: Track, where: str) -> Topic:
    topic = Topic(*heading(title, where), track=track)
    question = None
    for line in filter(None, map(str.strip, lines)):
        if line.startswith("Needs: "):
            topic.needs = split_list(line[7:])
        elif line.startswith("CCNA: "):
            topic.ccna = split_list(line[6:])
        elif line.startswith("- [ ] "):
            topic.can.append(line[6:])
        elif line.startswith("- ["):
            match = RESOURCE.fullmatch(line)
            if not match or match["kind"] not in KINDS:
                raise ValueError(f"{where}, {topic.id}: cannot read this resource: {line}")
            values = match.groupdict()
            topic.resources.append(Resource(**{**values, "mins": int(values["mins"]), "paid": bool(values["paid"])}))
        elif match := re.fullmatch(r"Drill (\d+)m: (.+)", line):
            topic.drill_mins, topic.drill = int(match[1]), match[2]
        elif line.startswith("Q: "):
            question = line[3:]
        elif line.startswith("A: ") and question:
            topic.cards.append(Card(short_id(topic.id, question), question, line[3:]))
            question = None
        elif not topic.why:
            topic.why = line
        else:
            raise ValueError(f"{where}, {topic.id}: cannot read this line: {line}")
    # The first two free resources are the ones to start with.
    for resource in [r for r in topic.resources if not r.paid and r.kind not in ("ref", "tool")][:2]:
        resource.core = True
    return topic


def read_track(path: Path) -> Track:
    (_, intro), *rest = sections(path.read_text(encoding="utf-8"))
    track = Track(*heading(intro[0].removeprefix("# "), path.name))
    for line in intro[1:]:
        if line.startswith("Days: "):
            track.days = line[6:]
        elif line.startswith("Path: "):
            track.path = line[6:]
        elif line.startswith("Line: "):
            track.line = line[6:]
    track.topics = [read_topic(title, lines, track, path.name) for title, lines in rest]
    return track


@dataclass
class Domain:
    title: str
    weight: str = ""
    goals: dict[str, str] = field(default_factory=dict)


@dataclass
class Exam:
    title: str
    facts: dict[str, str]
    domains: list[Domain]


def read_exam(path: Path) -> Exam:
    (_, intro), *rest = sections(path.read_text(encoding="utf-8"))
    facts = dict(line.split(": ", 1) for line in intro[1:] if line)
    domains = []
    for title, lines in rest:
        domain = Domain(heading(title, path.name)[1])
        for line in filter(None, map(str.strip, lines)):
            name, _, value = line.removeprefix("- ").partition(": ")
            if name == "Weight":
                domain.weight = value
            else:
                domain.goals[name] = value
        domains.append(domain)
    return Exam(intro[0].removeprefix("# "), facts, domains)


def read_quests(path: Path) -> list[Quest]:
    quests = []
    for title, lines in sections(path.read_text(encoding="utf-8"))[1:]:
        quest = Quest(*heading(title, path.name))
        for line in filter(None, map(str.strip, lines)):
            name, _, value = line.partition(": ")
            if line.startswith("- [ ] "):
                quest.steps.append(line[6:])
            elif name == "Track":
                quest.track = value
            elif name == "Time":
                quest.hours = int(value.removesuffix("h"))
            elif name == "Uses":
                quest.uses = split_list(value)
            elif name in ("Done", "Stretch"):
                setattr(quest, name.lower(), value)
            else:
                quest.about = f"{quest.about} {line}".strip()
        quests.append(quest)
    return quests


def read_lab(path: Path) -> Lab:
    text = path.read_text(encoding="utf-8")
    code = {}
    language = "sim"
    for match in re.finditer(r"^```(python|sql) (\w+)\n(.*?)^```$", text, flags=re.M | re.S):
        language = match[1]
        code[match[2]] = match[3].strip("\n")
    prose = re.sub(r"^```.*?^```$", "", text, flags=re.M | re.S).strip()
    title, *lines = prose.splitlines()
    facts, body = {}, []
    for line in lines:
        match = re.fullmatch(r"(Topic|Time|Packages|Kind): (.+)", line)
        if match and not any(body):
            facts[match[1]] = match[2]
        else:
            body.append(line)
    return Lab(
        id=path.stem,
        title=title.removeprefix("# "),
        topic=facts["Topic"],
        mins=int(facts["Time"].removesuffix("m")),
        kind=language,
        brief="\n".join(body).strip(),
        packages=split_list(facts.get("Packages", "")),
        code=code,
    )


@dataclass
class Library:
    tracks: list[Track]
    labs: list[Lab]
    exam: Exam

    def __post_init__(self) -> None:
        self.topics = {topic.id: topic for track in self.tracks for topic in track.topics}
        self.quests = [quest for track in self.tracks for quest in track.quests]


def load(root: Path = CONTENT) -> Library:
    tracks = [read_track(path) for path in sorted((root / "tracks").glob("*.md"))]
    by_id = {track.id: track for track in tracks}
    for quest in read_quests(root / "quests.md"):
        by_id[quest.track].quests.append(quest)
    labs = [read_lab(path) for path in sorted((root / "labs").glob("*.md"))]
    library = Library(tracks, sorted(labs, key=lambda lab: (lab.kind == "sim", lab.title)), read_exam(root / "ccna.md"))
    for lab in library.labs:
        library.topics[lab.topic].labs.append(lab)
    return library
