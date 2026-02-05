# Développement ElecFlow sans Docker

Ce guide permet de développer et tester ElecFlow **sans installer Docker**.  
Vous travaillez en local, vous testez, puis vous poussez sur Git.

---

## Prérequis (sans Docker)

- **Git**
- **Python 3.11+** — [python.org](https://www.python.org/downloads/)
- **Node.js 18+** — [nodejs.org](https://nodejs.org/)

Rien d’autre : pas de PostgreSQL ni Redis à installer. Le backend utilise **SQLite** en dev et **Redis est optionnel**.

---

## 1. Démarrer le backend

```powershell
cd c:\Users\binda\Desktop\ElecFlow\backend

# Créer l’environnement virtuel (une seule fois)
python -m venv venv

# Activer (à faire à chaque nouvelle console)
.\venv\Scripts\activate

# Installer les dépendances (une seule fois)
pip install -r requirements.txt

# Lancer l’API
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- **API** : http://localhost:8000  
- **Doc interactive** : http://localhost:8000/docs  
- **Health** : http://localhost:8000/health  

La base **SQLite** est créée automatiquement dans `backend/elecflow.db` au premier lancement.

---

## 2. Démarrer le frontend

Dans une **deuxième** fenêtre PowerShell :

```powershell
cd c:\Users\binda\Desktop\ElecFlow\frontend

# Installer les dépendances (une seule fois)
npm install

# Lancer le front en dev
npm run dev
```

- **App** : http://localhost:5173  

Le frontend appelle l’API sur `http://localhost:8000/api` par défaut (voir `frontend/.env` si besoin).

---

## 3. Workflow : développer → tester → Git

1. **Développer** : modifier le code (backend et/ou frontend).
2. **Tester** : backend sur 8000, frontend sur 5173, vérifier le comportement.
3. **Enregistrer et pousser** :
   ```powershell
   cd c:\Users\binda\Desktop\ElecFlow
   git add .
   git status
   git commit -m "Description de vos changements"
   git push
   ```

Répéter à chaque fois que vous avez une avancée à sauvegarder sur GitHub.

---

## 4. Fichier `.env` (optionnel)

Pour changer la config (clé secrète, URL API, etc.) :

**Backend** — `backend/.env` :

```env
# Base SQLite (déjà par défaut, pas besoin de PostgreSQL)
DATABASE_URL=sqlite+aiosqlite:///./elecflow.db

# Redis optionnel en dev (laisser tel quel si pas de Redis)
REDIS_URL=redis://localhost:6379/0

# Clé secrète (à changer en prod)
SECRET_KEY=your-secret-key-change-in-production
DEBUG=True
```

**Frontend** — `frontend/.env` :

```env
VITE_API_URL=http://localhost:8000/api
```

Si vous ne créez pas de `.env`, les valeurs par défaut suffisent pour développer.

---

## 5. Résumé des commandes utiles

| Action              | Où          | Commande |
|---------------------|------------|----------|
| Lancer l’API        | `backend/` | `.\venv\Scripts\activate` puis `uvicorn app.main:app --reload --port 8000` |
| Lancer le front     | `frontend/` | `npm run dev` |
| Tests backend       | `backend/` | `pytest tests/` |
| Build frontend      | `frontend/` | `npm run build` |
| Push sur GitHub     | racine     | `git add .` → `git commit -m "..."` → `git push` |

---

## 6. Ce qui manque encore au projet (à développer)

- **Auth** : finaliser login/register (backend + écrans frontend).
- **Éditeur 2D** : intégration Fabric.js (canvas, couches, grille, drag & drop composants).
- **Catalogue** : CRUD catalogue électrique + liaison avec l’éditeur.
- **CI** : faire passer le pipeline GitHub Actions (tests, lint).
- **Exports** : option DXF, polish PDF/Excel.
- **UI** : responsive, messages d’erreur, chargements.

On développe ces parties au fur et à mesure, on teste en local sans Docker, et on pousse sur Git après chaque étape.
