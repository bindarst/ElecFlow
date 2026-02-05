# Architecture Technique ElecFlow

## 🏗️ Vue d'ensemble de l'Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYERS                            │
├─────────────────────────────────────────────────────────────────────┤
│  Web Client (React)    Mobile App (RN)    Desktop (PyQt)  │
│  - Fabric.js Editor    - Expo               - OpenGL         │
│  - Redux Store        - React Navigation     - PyQt6          │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
                    ┌─────────────────────┐
                    │   API Gateway      │
                    │   (FastAPI)       │
                    │   - Auth          │
                    │   - Rate Limit    │
                    │   - CORS         │
                    └─────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    SERVICES LAYER                             │
├─────────────────────────────────────────────────────────────────────┤
│  User Service    Project Service   Validation Service            │
│  - Auth         - CRUD           - RGIE Validator              │
│  - Profile      - Layers         - NFC Validator               │
│                 - Collaboration   - AI Optimizer               │
│                                                            │
│  Export Service   Notification Service  AI Service              │
│  - PDF          - WebSocket         - Auto-placement           │
│  - Excel        - Email             - Circuit optimization     │
│  - DXF          - In-app            - Anomaly detection      │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    DATA LAYER                                │
├─────────────────────────────────────────────────────────────────────┤
│  PostgreSQL       Redis          MinIO (S3)                   │
│  - Projects      - Cache        - Files                       │
│  - Users        - Sessions     - Plans images                │
│  - Elements     - Pub/Sub      - Exports                    │
│  - Circuits     - Rate limit                                 │
│                 - Locks                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## 🔧 Stack Technique

### Frontend Web

**Framework & Libraries:**
- **React 18**: Framework UI avec Hooks
- **TypeScript**: Typage strict pour la fiabilité
- **Vite**: Build tool ultra-rapide
- **TailwindCSS**: Utility-first CSS

**Canvas & Graphics:**
- **Fabric.js**: Éditeur 2D performant
- **Konva.js** (alternative): Canvas GPU-accelerated

**State Management:**
- **Redux Toolkit**: State global
- **Zustand**: State local léger
- **React Query**: Cache & synchronisation serveur

**Routing & UI:**
- **React Router v6**: Routing client
- **Lucide React**: Icônes modernes
- **Recharts**: Graphiques analytics

### Backend

**Framework Core:**
- **FastAPI 0.104+**: API REST moderne & async
- **Pydantic v2**: Validation & sérialisation
- **Python 3.11+**: Dernières features

**Base de Données:**
- **PostgreSQL 15**: Base relationnelle robuste
- **SQLAlchemy 2.0**: ORM moderne
- **Alembic**: Migrations de schéma

**Cache & Message Queue:**
- **Redis 7+**: Cache, sessions, pub/sub
- **Celery**: Tasks asynchrones

**Storage:**
- **MinIO**: Compatible S3 pour fichiers

### Mobile (React Native)

**Framework:**
- **Expo SDK 50**: Plateforme mobile
- **React Native 0.72**: Framework natif

**AR Features:**
- **ARKit** (iOS)
- **ARCore** (Android)
- **ViroReact**: AR simplifié

### Desktop (Optionnel)

**Framework:**
- **PyQt6**: UI desktop multi-platform
- **OpenGL**: Rendu 3D performant
- **Python 3.11+**: Cohérence backend

## 🗄️ Schéma de Base de Données

### Relations Principales

```
User (1) ──<── (N) Project
  │                   │
  │                   ├── (1) ──<── (N) Level
  │                   │                   │
  │                   │                   ├── (1) ──<── (N) Room
  │                   │                   │                   │
  │                   │                   │                   ├── (1) ──<── (N) Wall
  │                   │                   │
  │                   ├── (1) ──<── (N) ElectricalElement
  │                   │                   │
  │                   │                   └── (N) ──<── (1) Circuit
  │                   │
  │                   ├── (1) ──<── (N) ValidationReport
  │                   │
  │                   └── (1) ──<── (N) Comment
```

### Tables Principales

#### Users
- `id`, `email`, `username`, `hashed_password`
- `role` (admin/electrician/client/viewer)
- `full_name`, `phone`, `company`
- `created_at`, `updated_at`

#### Projects
- `id`, `name`, `description`, `address`
- `owner_id` → Users
- `status` (draft/in_progress/validated/approved/completed)
- `regulation` (RGIE/NFC-15-100/NEN-1010)
- `total_power`, `total_cable_length`, `estimated_cost`

#### ElectricalElements
- `id`, `project_id` → Projects
- `element_type` (protection/command/socket/lighting/etc.)
- `name`, `description`, `reference`, `manufacturer`
- `position_x`, `position_y`, `height`, `rotation`
- `specifications`, `electrical_properties` (JSON)
- `power_rating`, `current_rating`, `voltage`
- `layer`, `is_visible`, `is_locked`

#### Circuits
- `id`, `project_id` → Projects
- `name`, `number`, `circuit_type`
- `protection_type`, `protection_rating`, `differential_rating`
- `cable_section`, `cable_type`, `cable_color`
- `phase` (L1/L2/L3)
- `max_points`, `current_points`
- `total_power`, `total_length`, `estimated_cost`
- `is_valid`, `validation_errors` (JSON)

#### ValidationReport
- `id`, `project_id` → Projects
- `created_by` → Users
- `regulation`
- `is_valid`
- `total_elements`, `valid_elements`, `invalid_elements`
- `warnings`, `errors` (JSON)
- `power_balance`, `phase_balance` (JSON)

## 🔄 Architecture des Services

### User Service
```
POST   /api/users/register
POST   /api/users/login
GET    /api/users/me
PUT    /api/users/{id}
DELETE /api/users/{id}
```

### Project Service
```
GET    /api/projects
POST   /api/projects
GET    /api/projects/{id}
PUT    /api/projects/{id}
DELETE /api/projects/{id}
```

### Electrical Elements Service
```
GET    /api/electrical-elements/project/{project_id}
POST   /api/electrical-elements
GET    /api/electrical-elements/{id}
PUT    /api/electrical-elements/{id}
DELETE /api/electrical-elements/{id}
```

### Validation Service
```
POST   /api/validations/project/{project_id}
GET    /api/validations/project/{project_id}/suggestions
```

### Export Service
```
POST   /api/exports/project/{project_id}/pdf
POST   /api/exports/project/{project_id}/excel
POST   /api/exports/project/{project_id}/dxf
```

## 🔐 Sécurité

### Authentification
- **JWT Tokens**: Access tokens de courte durée (1 semaine)
- **Refresh Tokens**: Optionnel pour authentification longue durée
- **Password Hashing**: Bcrypt avec cost factor 12
- **Rate Limiting**: 100 req/min par IP

### RBAC (Role-Based Access Control)

| Rôle | Créer Projet | Modifier Projet | Valider | Export | Admin |
|-------|---------------|-----------------|----------|--------|--------|
| Admin | ✅ | ✅ | ✅ | ✅ | ✅ |
| Electricien | ✅ | ✅ | ✅ | ✅ | ❌ |
| Client | ✅ | ✅ | ❌ | ✅ | ❌ |
| Viewer | ❌ | ❌ | ❌ | ❌ | ❌ |

### Protection API
- **CORS**: Configuré pour domaines autorisés
- **Helmet**: Headers de sécurité HTTP
- **SQL Injection Protection**: Paramétré SQLAlchemy
- **XSS Protection**: Sanitization des entrées

## 📊 Architecture de Validation

### Moteur RGIE

```python
class RGIEValidator:
    def __init__(self, regulation: Regulation):
        self.rules = self._load_regulation_rules()
    
    def validate_project(self, project_id: int) -> ValidationResult:
        1. Charger tous les circuits
        2. Charger tous les éléments
        3. Valider chaque circuit:
           - Nombre de points ≤ 8
           - Section câble appropriée
           - Protection adéquate
        4. Valider chaque élément:
           - Hauteur installation correcte
           - Zone humide respectée
           - Spécifications conformes
        5. Calculer équilibrage phases
        6. Vérifier puissance totale
        7. Générer suggestions optimisation
        return validation_result
```

### Règles de Validation RGIE

**Circuits:**
- Max 8 points par circuit (6 pour cuisine)
- Éclairage: 1.5mm² minimum
- Prises: 2.5mm² minimum
- Cuisine/SDB: différentiel 30mA obligatoire

**Éléments:**
- Prises: minimum 5cm du sol
- Interrupteurs: minimum 110cm du sol
- Éclairage: minimum 220cm du sol

**Zones Humides:**
- SDB: IP44 minimum pour prises/interrupteurs
- Cuisine: IP44 minimum près points d'eau
- Extérieur: IP55 minimum

**Équilibrage:**
- Déséquilibre phases < 30%

## 🔄 Architecture Collaboration

### WebSocket

```
Client 1 ──┐
            ├── WebSocket Server (Socket.io)
Client 2 ──┘
            │
            ├── Redis Pub/Sub
            │
            └── Broadcast modifications
```

### Types d'Événements

- `project:update`: Modification projet
- `element:move`: Déplacement élément
- `cursor:move`: Curseur utilisateur
- `comment:add`: Nouveau commentaire
- `lock:acquire`: Verrou élément
- `lock:release`: Libération verrou

### Optimistic UI

```
1. User modifie élément
2. UI update immédiate (optimistic)
3. Envoi au serveur
4. Confirmation ou conflit
5. Si conflit → Revert + Notif
```

## 🚀 Scalabilité

### Horizontal Scaling

```
Load Balancer
    ↓
┌───────┬───────┬───────┐
│ API 1 │ API 2 │ API 3 │
└───────┴───────┴───────┘
    ↓
┌───────┬───────┬───────┐
│ DB 1  │ DB 2  │ DB 3  │
└───────┴───────┴───────┘
   (PostgreSQL Cluster)
```

### Cache Strategy

- **L1 Cache**: React Query (client)
- **L2 Cache**: Redis (API)
- **L3 Cache**: PostgreSQL (database)

### CDN & Assets

- Frontend: CloudFront / Vercel
- Assets: CloudFlare / BunnyCDN
- API: Auto-scaling groups

## 📱 Architecture Mobile

### React Native Structure

```
src/
├── screens/         # Écrans app
├── navigation/      # Stack navigation
├── components/      # Composants réutilisables
├── services/        # API client
├── store/          # State management
├── offline/        # Sync hors-ligne
└── ar/             # Fonctionnalités AR
```

### Mode Hors-Ligne

```
┌─────────────────────────────────┐
│  Mobile App                  │
├─────────────────────────────────┤
│  SQLite (Local)              │
│  - Projects en cache          │
│  - Éléments modifiés       │
│  - Queue sync               │
└─────────────────────────────────┘
          ↓ (réseau)
┌─────────────────────────────────┐
│  Backend API                 │
│  - Sync delta               │
│  - Résolution conflits       │
└─────────────────────────────────┘
```

## 🔧 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
name: CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - Checkout code
      - Setup Python
      - Install dependencies
      - Run pytest
      - Coverage report
  
  build:
    needs: test
    steps:
      - Build Docker images
      - Push to registry
  
  deploy:
    needs: build
    if: github.ref == 'main'
    steps:
      - Deploy to AWS/ECS
      - Run migrations
      - Health check
```

## 📈 Monitoring & Logging

### Stack Monitoring

- **Prometheus**: Métriques
- **Grafana**: Dashboards
- **Loki**: Logs centralisés
- **Sentry**: Error tracking

### KPIs à Suivre

**Techniques:**
- API Response Time (p50, p95, p99)
- Error Rate
- Uptime
- Database Query Performance
- Cache Hit Rate

**Business:**
- Active Users (DAU, MAU)
- Projects Created
- Exports Generated
- Validation Runs
- User Retention

## 🔮 Extensions Futures

### API Marketplace

- Plugin system basé sur webhooks
- Extensions tierces:
  - Normes additionnelles
  - Fournisseurs spécialisés
  - Templates personnalisés
  - Intégrations ERP

### Desktop Client

- Mode offline complet
- Performance native OpenGL
- Intégration logiciels CAO
- Export formats natifs

## 📚 Documentation

**Developer:**
- API Documentation (Swagger/OpenAPI)
- Architecture Decision Records (ADR)
- Code Guidelines
- Onboarding Guide

**User:**
- Getting Started
- User Manuals (FR, NL, EN)
- Video Tutorials
- FAQ
