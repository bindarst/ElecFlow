# ElecFlow - SAAS de Dessin Électrique Résidentiel

## 📋 Vue d'ensemble

Application SAAS complète pour la conception, validation et gestion de plans électriques résidentiels, conforme aux normes RGIE, NFC 15-100 et NEN 1010.

## 🏗️ Architecture

```
ElecFlow/
├── backend/           # FastAPI + PostgreSQL + Redis
├── frontend/          # React 18 + TypeScript + Vite
├── mobile/           # React Native + Expo
├── infrastructure/    # Docker + Kubernetes + Terraform
└── docs/             # Documentation complète
```

## 🚀 Quick Start

### Prérequis
- Docker & Docker Compose
- Node.js 18+
- Python 3.11+
- PostgreSQL 15+

### Installation

```bash
# Cloner et installer les dépendances
git clone <repo-url>
cd ElecFlow

# Lancer l'environnement complet
docker-compose up -d

# Ou développement local
cd backend && python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload

cd frontend && npm install
npm run dev
```

## 📊 MVP Features (v0.1)

✅ Éditeur web 2D avec Fabric.js
✅ Validation RGIE automatique
✅ Export PDF haute résolution
✅ Système de couches (architecturale, électrique, annotations)
✅ Catalogue électrique complet
✅ Base de données PostgreSQL

## 🔮 Roadmap

### Phase 1 (Mois 1-3): MVP Core
- Éditeur web + validation RGIE + export PDF
- Backend API complète
- Authentification JWT
- Collaboration basique

### Phase 2 (Mois 4-6): Collaboration & IA
- Collaboration temps réel multi-utilisateurs
- Chat intégré et commentaires
- IA pour optimisation automatique
- Calculs avancés

### Phase 3 (Mois 7-9): Mobile & AR
- Application React Native
- Mode AR pour visualisation sur site
- Saisie vocale et photos annotées
- Mode hors-ligne

### Phase 4 (Mois 10-12): Entreprise
- CRM et facturation
- Intégrations fournisseurs
- Dashboard analytics
- Marketplace extensions

## 👥 Équipe Recommandée

- **2x Développeurs Fullstack** (Backend + Frontend)
- **1x Développeur Mobile** (React Native)
- **1x DevOps Engineer**
- **1x UX/UI Designer**
- **1x QA Engineer**

## 💰 Estimation Budget Annuel

- Développement: €400K-600K
- Infrastructure (AWS/Azure): €12K-24K/an
- Licences tierces: €5K-10K/an
- Total: **€417K-634K/an**

## 📝 Documentation

- [Architecture Technique](docs/architecture/README.md)
- [API Documentation](docs/api/README.md)
- [Guide Utilisateur](docs/user/README.md)
- [Database Schema](docs/architecture/database.md)

## 📄 Licence

Propriétaire - Tous droits réservés

## 📞 Contact

support@elecflow.io
