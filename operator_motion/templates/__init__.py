"""Template registry: a config `type` expands into a list of Director beats.
A config may also give `beats:` directly, or `pre:` / `post:` beats around a template.
Every series template ends on the shared registration CTA unless `cta: false`."""


def _sel(c):
    s = c.get("selection", {})
    return {"beat": "selection", "pre": s.get("pre", "YOU HAVE BEEN"),
            "word": s.get("word", "SELECTED."), "button": s.get("button", "ACCEPT"),
            "need": c.get("message", {}).get("secondary",
                                             f"PLAYER {c.get('player', {}).get('id', '07')} NEEDS AN OPERATOR."),
            "timer": c.get("timer", 30), "mark": "selected"}


T = {
    "game_explanation": lambda c: [
        {"beat": "slam", "lines": [{"text": l, "color": "red" if i == 0 else "white"}
                                   for i, l in enumerate(c.get("hook", ["12 REAL PEOPLE.", "ENTER A GAME."]))]},
        {"beat": "population", "count": c.get("players", 12), "label": "PLAYERS", "highlight": c.get("highlight")},
        {"beat": "counter", "value": c.get("operators", 1842997), "label": "OPERATORS", "dissolve": True},
        {"beat": "connection", "from": "OPERATOR #081492", "to": "PLAYER 07",
         "caption": c.get("caption", "EVERY PLAYER NEEDS AN OPERATOR."), "mark": "connection"},
    ],
    "player_profile": lambda c: [
        {"beat": "profile", "id": c["player"]["id"], "name": c["player"].get("name", ""),
         "stats": c["player"].get("stats", [["LIVES", 3, 3], ["KEYS", 0, 4]]), "mark": "profile"},
    ],
    "operator_selection": lambda c: [
        {"beat": "population", "kind": "operators", "label": "OPERATORS ONLINE", "color": "white", "hold": 1.6},
        _sel(c),
        {"beat": "connection", "from": f"OPERATOR #{c.get('operator', {}).get('id', '081492')}",
         "to": f"PLAYER {c.get('player', {}).get('id', '07')}",
         "caption": c.get("message", {}).get("tertiary", "YOU ARE NOW CONNECTED."), "mark": "connection"},
    ],
    "quest": lambda c: [{"beat": "quest", "title": c.get("title", "QUEST"),
                         "steps": c.get("steps", ["PLAYER", "ROOM", "KEY", "EXIT"])}],
    "decision": lambda c: [
        {"beat": "choice", **c.get("decision", {})},
        {"beat": "flash", "mode": "command", "words": c.get("command", ["COMMAND", "SENT."]), "mark": "command"},
    ],
    "help_sabotage": lambda c: [
        {"beat": "connection", "from": "OPERATOR #081492", "to": "PLAYER 07", "hold": 2.4},
        {"beat": "grammar", "kind": "critical", "travel": False},
        {"beat": "choice", **c.get("decision", {}), "mark": "help_sabotage"},
        {"beat": "flash", "mode": "command", "words": c.get("command", ["COMMAND", "SENT."])},
    ],
    "red_room": lambda c: [
        {"beat": "slam", "lines": [{"text": "THE RED ROOM", "color": "red", "size": 200}], "hold": .5},
        {"beat": "red_room", **c.get("red_room", {}), "mark": "red_room"},
        {"beat": "choice", **c.get("decision", {})},
    ],
    "world_event": lambda c: [{"beat": "world_event", **c["event"], "mark": "event"}],
    "faction": lambda c: [
        {"beat": "network", "kind": "alliance", "names": c.get("members"), "word": c.get("name", "FACTION")},
        {"beat": "map", "regions": c.get("territory", {"THE YARD": [-200, -300], "THE DISTRICT": [250, 100],
                                                       "THE VAULT": [-150, 500]}), "hold": 1.4},
    ],
    "secret": lambda c: [{"beat": "secret", **c["secret"], "mark": "secret"}],
    "player_elimination": lambda c: [{"beat": "elimination", "id": c["player"]["id"],
                                      "lives": c["player"].get("lives", 3), "mark": "eliminated"},
                                     {"beat": "flash", "mode": "sealed",
                                      "words": ["PLAYER " + c["player"]["id"], "GONE."]}],
    "operator_rank": lambda c: [{"beat": "rank", **c["rank"], "mark": "rank"}],
    "consequence_reveal": lambda c: [
        {"beat": "flash", "mode": "command", "words": c.get("command", ["COMMAND", "SENT."])},
        {"beat": "chain", "root": c.get("root", "OPERATOR #081492"), "steps": c["consequences"],
         "tagline": c.get("tagline"), "mark": "consequence"},
        {"beat": "flash", "mode": "failure", "text": c.get("failure", "CONNECTION LOST")},
        {"beat": "flash", "mode": "sealed", "words": c.get("sealed", ["CONSEQUENCE", "SEALED."]),
         "mark": "sealed"},
    ],
    "registration_cta": lambda c: [
        {"beat": "flash", "mode": "signal", "pre": c.get("signal_pre", "THE GAME IS"), "word": c.get("word", "RECRUITING.")},
    ],
}


def expand(cfg):
    if "beats" in cfg:
        beats = list(cfg["beats"])
    else:
        beats = cfg.get("pre", []) + T[cfg["type"]](cfg) + cfg.get("post", [])
    if cfg.get("cta", True) is not False and not any(b["beat"] == "cta" for b in beats):
        cta = cfg.get("cta") if isinstance(cfg.get("cta"), dict) else {}
        beats.append({"beat": "cta", "travel": False, **cta})
    return beats


TEMPLATES = sorted(T)
