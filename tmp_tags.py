import json, collections
data = json.load(open("src/data/shenci-story.json", encoding="utf-8"))
tags = collections.Counter()
def walk(node):
    if isinstance(node, dict):
        t = node.get("tag")
        if isinstance(t, str):
            tags[t] += 1
        for v in node.values():
            walk(v)
    elif isinstance(node, list):
        for v in node:
            walk(v)
walk(data)
for t, n in tags.most_common():
    print(n, t)
