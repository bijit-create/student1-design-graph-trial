"""Route an LLM's evidence-backed assessment. Uses only the Python standard library."""
import argparse
import json
from pathlib import Path


def route(navigation, state):
    fields = navigation["fields"]
    for name, allowed in fields.items():
        if state.get(name) not in allowed:
            raise ValueError(f"{name}: choose one of {', '.join(allowed)}")
    extra = set(state) - set(fields)
    if extra:
        raise ValueError(f"Unknown state fields: {', '.join(sorted(extra))}")
    for rule in navigation["routing"]["rules"]:
        if all(state[key] in (value if isinstance(value, list) else [value])
               for key, value in rule["when"].items()):
            activity = next(a for a in navigation["activities"] if a["id"] == rule["to"])
            return {"current_node": activity["id"], "rule_id": rule["id"],
                    "basis": rule["reason"], "action": activity["act"],
                    "expected_output": activity["output"]}
    raise ValueError("No matching rule")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("state", type=Path, help="JSON file with the eight assessed fields")
    parser.add_argument("--graph", type=Path, default=Path(__file__).with_name("graph.json"))
    args = parser.parse_args()
    graph = json.loads(args.graph.read_text(encoding="utf-8"))
    state = json.loads(args.state.read_text(encoding="utf-8"))
    try:
        print(json.dumps(route(graph["navigation"], state), indent=2, ensure_ascii=False))
    except ValueError as err:
        parser.error(str(err))
