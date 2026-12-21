import os, re, sys, html, urllib.parse, collections

root = os.path.abspath(sys.argv[1])
pat = re.compile(r'(?:href|src)="([^"]*)"')
pages, missing, script_hits = [], collections.Counter(), collections.Counter()
logo_forms, build_ids = set(), set()
# Every topic page loads all four - one template, one head fragment. The
# fragment fills webhelp.fragment.head.topic.page, so it reaches topic pages
# only: index.html, search.html, indexTerms.html and cshelp.html never carry
# these scripts and do not need them. Expect (N-4)/N on every publication -
# 95/99 for pub-5, 8/12 for pub-10's instructor build, 6/10 for its student
# build. A count below that means the fragment did not reach some topic page.
# gramframe.bundle.js is a no-op where there is no gram-config table, so pub-5
# loading it is expected, not a fault.
SCRIPTS = ("current-handler.js", "sorttable.js", "harmonics.js",
           "gramframe.bundle.js", "gram-expand.js")

for dp, _, fn in os.walk(root):
    for f in fn:
        if not f.endswith(".html"):
            continue
        p = os.path.join(dp, f)
        t = open(p, encoding="utf-8", errors="ignore").read()
        pages.append(p)
        for s in SCRIPTS:
            if s in t:
                script_hits[s] += 1
        for m in pat.findall(t):
            build_ids.update(re.findall(r"buildId=(\d+)", m))
            if "corp_logo" in m:
                logo_forms.add(m)
            u = m.split("#")[0].split("?")[0]
            if not u or u.startswith(("http", "mailto", "javascript", "data:", "#")):
                continue
            u = urllib.parse.unquote(html.unescape(u))
            if not os.path.exists(os.path.normpath(os.path.join(dp, u))):
                missing[u] += 1

app = os.path.join(root, "oxygen-webhelp", "app")
have = lambda n: "yes" if os.path.exists(os.path.join(app, n)) else "NO"

# The publication title is the map title after filtering. Pub-9 and pub-10
# publish from one map whose title carries both names behind audience="-trainee"
# (Pub-10) / audience="trainee" (Pub-9) <ph> elements, and each scenario
# excludes the other's - so this line is the quick check that a publish is the
# edition it claims to be.
def pub_title():
    try:
        t = open(os.path.join(root, "index.html"), encoding="utf-8", errors="ignore").read()
    except OSError:
        return "(no index.html)"
    m = re.search(r"<title>(.*?)</title>", t, re.S)
    return html.unescape(m.group(1)).strip() if m else "(no <title>)"

print(f"root            : {root}")
print(f"publication     : {pub_title()}")
print(f"html pages      : {len(pages)}   files: {sum(len(f) for _,_,f in os.walk(root))}")
print(f"oxygen buildIds : {sorted(build_ids)}")
print("era markers     : commons.css=%s commons.js=%s | bootstrap.css=%s main.css=%s jquery.js=%s"
      % (have("commons.css"), have("commons.js"), have("bootstrap.css"), have("main.css"), have("jquery.js")))
print("script coverage : " + "  ".join(f"{s}={script_hits[s]}/{len(pages)}" for s in SCRIPTS))
print("search index    : " + ("built" if os.path.exists(os.path.join(app, "search", "index", "index.js")) else "MISSING"))
print("logo src forms  : " + (", ".join(sorted(logo_forms)) or "(none)"))
print(f"broken refs     : {len(missing)} distinct, {sum(missing.values())} occurrences")
for k, v in missing.most_common(15):
    print(f"   {v:5d}  {k}")
