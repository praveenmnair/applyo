#!/usr/bin/env python3
"""Copies the Applyo skill rules into the connector, so the plugin and the connector share one source.

Run: python3 scripts/sync_playbooks.py [PATH_TO_gen.py]
Writes src/generated/playbooks.json. gen.py is the Applyo Claude plugin's generator; its SKILLS,
TRUTH and READING text are the single source of truth for every Applyo AI rule.
"""
import importlib.util, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) < 2:
    sys.exit("Usage: python3 scripts/sync_playbooks.py PATH_TO_gen.py")
gen_path = sys.argv[1]

spec = importlib.util.spec_from_file_location("applyo_gen", gen_path)
gen = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gen)

out = {"version": gen.VERSION, "truth": gen.TRUTH.strip(), "reading": gen.READING.strip(), "skills": {}}
for name, s in gen.SKILLS.items():
    skill_md = gen.render(name, s)
    body = skill_md.split("\n---\n", 1)[1].strip()  # drop the YAML frontmatter
    out["skills"][name] = {"description": s["description"], "skill_md": skill_md, "body": body}

dest = os.path.join(HERE, "..", "src", "generated", "playbooks.json")
with open(dest, "w") as f:
    json.dump(out, f, indent=1, ensure_ascii=False)
print("wrote", os.path.normpath(dest), "with", len(out["skills"]), "playbooks")
