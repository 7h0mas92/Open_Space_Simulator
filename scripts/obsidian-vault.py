"""Construit le coffre Obsidian VAULT/OSS à partir de la doc du dépôt (copie + wikilinks).

Usage : python3 scripts/obsidian-vault.py [dossier_du_coffre]
La source reste docs/ ; seuls les dossiers numérotés du coffre sont régénérés,
les notes personnelles et .obsidian sont conservés.
"""
import os, re, sys, shutil, json
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, "VAULT", "OSS")
MAP = {  # source -> (dossier du coffre, titre, tags)
 "CLAUDE.md": ("00 Accueil", "Règles et index (CLAUDE)", ["regles"]),
 "CONTEXTE.md": ("00 Accueil", "Contexte de passation", ["contexte"]),
 "README.md": ("00 Accueil", "README", ["readme"]),
 "ARBORESCENCE.md": ("40 Dev", "Arborescence", ["dev"]),
}
DIRS = {"docs/cahier-des-charges": ("10 Cahier des charges", ["cahier-des-charges"]),
        "docs/etat": ("20 État", ["etat"]), "docs/architecture": ("30 Architecture", ["architecture"]),
        "docs/dev": ("40 Dev", ["dev"])}
for d,(folder,tags) in DIRS.items():
    for f in sorted(os.listdir(os.path.join(REPO,d))):
        if f.endswith(".md"):
            MAP[f"{d}/{f}"] = (folder, f"{folder.split(' ',1)[1]} - {f[:-3]}", tags)
for f in ["balance.md"]: MAP[f"docs/{f}"] = ("40 Dev", "Équilibrage (balance)", ["dev"])
for f in ["historique.md","PASSATION-THOMAS.md","proposition-mode-histoire.md"]:
    MAP[f"docs/{f}"] = ("90 Archives", f[:-3], ["archive"])
def note(src): return MAP[src][1]
link = re.compile(r'\[([^\]]+)\]\(([^)\s]+?\.md)(#[^)]*)?\)')
if os.path.isdir(OUT):
    for d in os.listdir(OUT):
        if d[:2].isdigit(): shutil.rmtree(os.path.join(OUT,d))
for src,(folder,title,tags) in MAP.items():
    p=os.path.join(REPO,src)
    if not os.path.exists(p): continue
    txt=open(p,encoding="utf-8").read()
    base=os.path.dirname(src)
    def rep(m):
        tgt=os.path.normpath(os.path.join(base,m.group(2)))
        if tgt in MAP:
            h=m.group(3) or ""
            return f"[[{note(tgt)}{h}|{m.group(1).strip('`')}]]"
        return m.group(0)
    txt=link.sub(rep,txt)
    fm=f"---\ntitle: \"{title}\"\nsource: {src}\ntags: [{', '.join(['oss']+tags)}]\n---\n\n> [!info] Copie générée depuis `{src}` (dépôt). Modifier la source dans le dépôt, puis relancer `python3 scripts/obsidian-vault.py`.\n\n"
    os.makedirs(os.path.join(OUT,folder),exist_ok=True)
    open(os.path.join(OUT,folder,title+".md"),"w",encoding="utf-8").write(fm+txt+f"\n\n---\nRetour : [[Accueil]] · Dossier : {folder.split(' ',1)[1]}\n")
# Accueil (MOC)
groups={}
for src,(folder,title,_) in MAP.items(): groups.setdefault(folder,[]).append(title)
moc="---\ntitle: Accueil\ntags: [oss, moc]\n---\n# Open Space Simulator 2026 : coffre du projet\n\nPoint d'entrée. Commencer par [[Contexte de passation]] puis [[Règles et index (CLAUDE)]].\n\n"
for g in sorted(groups):
    moc+=f"## {g.split(' ',1)[1]}\n"+"".join(f"- [[{t}]]\n" for t in sorted(groups[g]))+"\n"
moc+="## Recherches utiles\n```dataview\nLIST FROM #etat\n```\n(nécessite le plugin communautaire Dataview, facultatif)\n"
open(os.path.join(OUT,"00 Accueil","Accueil.md"),"w",encoding="utf-8").write(moc)
ob=os.path.join(OUT,".obsidian"); os.makedirs(ob,exist_ok=True)
for name,data in {"app.json":{"useMarkdownLinks":False,"newLinkFormat":"shortest","alwaysUpdateLinks":True},
                  "workspace.json":None}.items():
    fp=os.path.join(ob,name)
    if data and not os.path.exists(fp): json.dump(data, open(fp, "w"), indent=2)
print(len(MAP),"notes")
