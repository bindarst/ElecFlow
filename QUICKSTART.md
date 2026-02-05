# Quick Start - ElecFlow

## 🚀 Démarrage Rapide

Ce guide vous permet de démarrer l'environnement de développement ElecFlow en quelques minutes.

## Prérequis

- **Docker & Docker Compose** v20.10+
- **Git** pour cloner le repository
- **Node.js** 18+ (optionnel pour développement local)
- **Python** 3.11+ (optionnel pour développement local)
- **PostgreSQL** 15+ (optionnel pour développement local)

## Installation

### 1. Cloner le Repository

```bash
git clone <repository-url>
cd ElecFlow
```

### 2. Lancer avec Docker (Recommandé)

```bash
docker-compose up -d
```

Cela va démarrer:
- **PostgreSQL** sur le port 5432
- **Redis** sur le port 6379
- **Backend API** sur http://localhost:8000
- **Frontend** sur http://localhost:5173

### 3. Vérifier l'Installation

#### Backend Health Check

```bash
curl http://localhost:8000/health
```

**Response attendue:**
```json
{
  "status": "healthy",
  "database": "connected",
  "redis": "connected"
}
```

#### Frontend

Ouvrir votre navigateur sur: http://localhost:8000

## 📁 Structure du Projet

```
ElecFlow/
├── backend/                    # API FastAPI
│   ├── app/
│   │   ├── api/            # Routes API
│   │   │   ├── routes/
│   │   │   │   ├── users.py
│   │   │   │   ├── projects.py
│   │   │   │   ├── electrical_elements.py
│   │   │   │   ├── validations.py
│   │   │   │   └── exports.py
│   │   ├── core/           # Configuration core
│   │   │   ├── config.py
│   │   │   ├── database.py
│   │   │   └── security.py
│   │   ├── models/         # SQLAlchemy ORM
│   │   │   └── models.py
│   │   ├── services/       # Business logic
│   │   │   ├── rgie_validator.py
│   │   │   ├── pdf_exporter.py
│   │   │   └── excel_exporter.py
│   │   └── main.py         # Application entry point
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/                   # React Application
│   ├── src/
│   │   ├── components/    # UI Components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── services/      # API client
│   │   ├── store/         # State management
│   │   ├── types/         # TypeScript types
│   │   └── main.tsx       # Entry point
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile
│
├── mobile/                     # React Native (à venir)
│   └── app/
│
├── infrastructure/             # DevOps/K8s configs
│   ├── docker/
│   ├── kubernetes/
│   └── terraform/
│
├── docs/                      # Documentation
│   ├── api/
│   │   └── README.md        # API Documentation
│   ├── architecture/
│   │   └── README.md        # Architecture details
│   ├── DEVELOPMENT_PLAN.md   # 12-month roadmap
│   └── user/
│       └── README.md        # User guide (à venir)
│
├── docker-compose.yml          # Orchestration containers
└── README.md                 # Project overview
```

## 🔧 Développement Local

### Backend

```bash
cd backend

# Créer environnement virtuel
python -m venv venv

# Activer environnement
# Sur Windows:
venv\Scripts\activate
# Sur Linux/Mac:
source venv/bin/activate

# Installer dépendances
pip install -r requirements.txt

# Lancer le serveur
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**API Documentation:** http://localhost:8000/docs
**Swagger UI:** http://localhost:8000/docs
**ReDoc:** http://localhost:8000/redoc

### Frontend

```bash
cd frontend

# Installer dépendances
npm install

# Lancer en mode développement
npm run dev
```

L'application sera accessible sur: http://localhost:5173

## 🗄️ Base de Données

### Connection PostgreSQL

**Host:** localhost
**Port:** 5432
**User:** elecflow
**Password:** elecflow_pass
**Database:** elecflow

### Créer les Tables

```bash
cd backend
alembic upgrade head
```

## 🧪 Tests

### Backend Tests

```bash
cd backend
pytest tests/ --cov=app --cov-report=html
```

### Frontend Tests

```bash
cd frontend
npm test
```

## 🔑 Premiers Pas

### 1. Créer un Utilisateur

```bash
curl -X POST http://localhost:8000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "SecurePass123!",
    "full_name": "Test User"
  }'
```

### 2. Se Connecter

```bash
curl -X POST http://localhost:8000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test@example.com",
    "password": "SecurePass123!"
  }'
```

Sauvegardez le `access_token` reçu.

### 3. Créer un Projet

```bash
curl -X POST http://localhost:8000/api/projects \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mon Premier Projet",
    "description": "Description du projet",
    "regulation": "RGIE"
  }'
```

### 4. Ajouter un Élément Électrique

```bash
curl -X POST http://localhost:8000/api/electrical-elements \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "project_id": 1,
    "element_type": "socket",
    "name": "Prise 16A",
    "position_x": 100.0,
    "position_y": 100.0,
    "power_rating": 3680.0,
    "current_rating": 16.0,
    "voltage": 230.0
  }'
```

### 5. Valider le Projet

```bash
curl -X POST http://localhost:8000/api/validations/project/1 \
  -H "Authorization: Bearer <your_token>"
```

### 6. Exporter en PDF

```bash
curl -X POST http://localhost:8000/api/exports/project/1/pdf \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "include_legend": true,
    "include_dimensions": true,
    "paper_size": "A4"
  }' \
  --output project_plan.pdf
```

## 📚 Documentation

- **Architecture Technique:** `docs/architecture/README.md`
- **API Documentation:** `docs/api/README.md`
- **Plan de Développement:** `docs/DEVELOPMENT_PLAN.md`
- **Interactive API Docs:** http://localhost:8000/docs

## 🔧 Configuration

### Variables d'Environnement

Créez un fichier `.env` à la racine du projet:

```env
# Backend
DATABASE_URL=postgresql+asyncpg://elecflow:elecflow_pass@localhost:5432/elecflow
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=your-secret-key-change-in-production
DEBUG=True

# MinIO (Storage S3)
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=elecflow-files

# Frontend
VITE_API_URL=http://localhost:8000/api
```

## 🐛 Troubleshooting

### Docker Containers ne démarrent pas

```bash
# Voir les logs
docker-compose logs

# Voir les logs d'un service spécifique
docker-compose logs backend
docker-compose logs postgres
docker-compose logs redis
```

### Erreur de connexion Database

```bash
# Vérifier si PostgreSQL est en cours d'exécution
docker ps | grep postgres

# Se connecter manuellement
docker exec -it elecflow-db psql -U elecflow -d elecflow
```

### Erreur de connexion Redis

```bash
# Vérifier Redis
docker exec -it elecflow-redis redis-cli ping
# Devrait répondre: PONG
```

### Problèmes de Ports

Si les ports 5432, 6379, 8000, ou 5173 sont déjà utilisés, modifiez `docker-compose.yml`:

```yaml
services:
  postgres:
    ports:
      - "5433:5432"  # Changer le port host
```

## 🚀 Déploiement Production

### Build Production

```bash
# Backend
docker build -t elecflow-backend ./backend

# Frontend
cd frontend
npm run build
docker build -t elecflow-frontend .
```

### Kubernetes

```bash
kubectl apply -f infrastructure/kubernetes/
```

### Terraform

```bash
cd infrastructure/terraform
terraform init
terraform plan
terraform apply
```

## 📈 Monitoring

### Prometheus & Grafana

Prometheus est configuré pour scraper les métriques sur `/metrics`

### Logs

- **Backend logs:** `docker-compose logs backend`
- **Frontend logs:** Console browser

## 🤝 Contribution

1. Fork le repository
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Propriétaire - Tous droits réservés

## 📞 Support

- Email: support@elecflow.io
- Documentation: https://docs.elecflow.io
- Status: https://status.elecflow.io
