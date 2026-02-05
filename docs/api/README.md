# API Documentation ElecFlow

## Base URL

```
Production: https://api.elecflow.io
Staging: https://api-staging.elecflow.io
Local: http://localhost:8000
```

## Authentication

Toutes les endpoints protégés nécessitent un token JWT dans le header:

```
Authorization: Bearer <access_token>
```

### Obtenir un Token

```http
POST /api/users/login
Content-Type: application/json

{
  "username": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "user@example.com",
    "full_name": "Jean Dupont",
    "role": "electrician",
    "is_active": true
  }
}
```

## Users API

### Register User

```http
POST /api/users/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "jeandupont",
  "password": "SecurePass123!",
  "full_name": "Jean Dupont",
  "phone": "+32471234567",
  "company": "Électriciens Pro"
}
```

**Response 201:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "jeandupont",
  "full_name": "Jean Dupont",
  "role": "client",
  "is_active": true,
  "phone": "+32471234567",
  "company": "Électriciens Pro",
  "created_at": "2025-02-05T10:00:00Z"
}
```

### Get Current User

```http
GET /api/users/me
Authorization: Bearer <token>
```

### Update User

```http
PUT /api/users/{user_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "full_name": "Jean Dupont",
  "phone": "+32471234568",
  "company": "Électriciens Pro Updated"
}
```

## Projects API

### List Projects

```http
GET /api/projects?skip=0&limit=100
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Maison Dupont - Rénovation",
    "description": "Rénovation électrique complète",
    "address": "15 Rue du Marché, 1000 Bruxelles",
    "status": "in_progress",
    "regulation": "RGIE",
    "total_power": 8500.0,
    "total_cable_length": 245.5,
    "estimated_cost": 3250.00,
    "created_at": "2025-02-01T10:00:00Z",
    "updated_at": "2025-02-05T14:30:00Z"
  }
]
```

### Create Project

```http
POST /api/projects
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Nouveau Projet",
  "description": "Description du projet",
  "address": "Adresse du chantier",
  "regulation": "RGIE"
}
```

### Get Project

```http
GET /api/projects/{project_id}
Authorization: Bearer <token>
```

### Update Project

```http
PUT /api/projects/{project_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Projet Renommé",
  "status": "validated"
}
```

### Delete Project

```http
DELETE /api/projects/{project_id}
Authorization: Bearer <token>
```

**Response 204:** No Content

## Electrical Elements API

### List Project Elements

```http
GET /api/electrical-elements/project/{project_id}
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": 1,
    "project_id": 1,
    "room_id": 5,
    "circuit_id": 3,
    "element_type": "socket",
    "sub_type": "16A",
    "reference": "L774",
    "manufacturer": "Legrand",
    "name": "Prise 16A",
    "description": "Prise standard 16A",
    "position_x": 250.5,
    "position_y": 180.3,
    "height": 0.1,
    "rotation": 0.0,
    "specifications": {
      "ip_rating": "IP20",
      "color": "white"
    },
    "electrical_properties": {
      "current": 16,
      "voltage": 230
    },
    "power_rating": 3680.0,
    "current_rating": 16.0,
    "voltage": 230.0,
    "layer": "electrical",
    "is_visible": true,
    "is_locked": false,
    "created_at": "2025-02-05T10:00:00Z",
    "updated_at": "2025-02-05T14:30:00Z"
  }
]
```

### Create Element

```http
POST /api/electrical-elements
Authorization: Bearer <token>
Content-Type: application/json

{
  "project_id": 1,
  "room_id": 5,
  "circuit_id": 3,
  "element_type": "socket",
  "sub_type": "16A",
  "reference": "L774",
  "manufacturer": "Legrand",
  "name": "Prise 16A",
  "description": "Prise standard 16A",
  "position_x": 250.5,
  "position_y": 180.3,
  "height": 0.1,
  "rotation": 0.0,
  "specifications": {
    "ip_rating": "IP20",
    "color": "white"
  },
  "electrical_properties": {
    "current": 16,
    "voltage": 230
  },
  "power_rating": 3680.0,
  "current_rating": 16.0,
  "voltage": 230.0
}
```

**Response 201:** Created element with ID

### Get Element

```http
GET /api/electrical-elements/{element_id}
Authorization: Bearer <token>
```

### Update Element

```http
PUT /api/electrical-elements/{element_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "position_x": 300.0,
  "position_y": 200.0,
  "height": 0.15
}
```

### Delete Element

```http
DELETE /api/electrical-elements/{element_id}
Authorization: Bearer <token>
```

**Response 204:** No Content

## Validation API

### Validate Project

```http
POST /api/validations/project/{project_id}
Authorization: Bearer <token>
```

**Response:**
```json
{
  "is_valid": true,
  "errors": [],
  "warnings": [
    "Circuit Circuit 1 has only 3 points. Consider merging with another circuit."
  ],
  "statistics": {
    "total_elements": 42,
    "total_circuits": 6,
    "total_power_kw": 8.5,
    "total_cable_length_m": 245.5,
    "elements_by_type": {
      "socket": 18,
      "lighting": 12,
      "command": 8,
      "protection": 4
    },
    "circuits_by_type": {
      "sockets": 3,
      "lighting": 2,
      "specialized": 1
    }
  },
  "circuit_validations": [
    {
      "circuit_id": 1,
      "circuit_name": "Prises Salon",
      "is_valid": true,
      "errors": [],
      "warnings": ["Only 3 points, consider merging"]
    }
  ]
}
```

### Get Optimization Suggestions

```http
GET /api/validations/project/{project_id}/suggestions
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "type": "merge_circuits",
    "circuit_id": 1,
    "message": "Circuit Circuit 1 has only 3 points. Consider merging with another circuit."
  },
  {
    "type": "cable_optimization",
    "circuit_id": 2,
    "message": "Circuit Circuit 2 could use 1.5mm² cable for better efficiency."
  },
  {
    "type": "power_balance",
    "message": "Phase imbalance detected: 25% (L1: 3500W, L2: 2800W, L3: 2200W)"
  }
]
```

## Export API

### Export PDF

```http
POST /api/exports/project/{project_id}/pdf
Authorization: Bearer <token>
Content-Type: application/json

{
  "include_legend": true,
  "include_dimensions": true,
  "paper_size": "A4",
  "orientation": "portrait"
}
```

**Response:** PDF file download

### Export Excel

```http
POST /api/exports/project/{project_id}/excel
Authorization: Bearer <token>
```

**Response:** Excel file (.xlsx) download with sheets:
- Résumé
- Circuits
- Éléments
- Résumé par Type

### Export DXF (Coming Soon)

```http
POST /api/exports/project/{project_id}/dxf
Authorization: Bearer <token>
```

**Response:** DXF file download (AutoCAD compatible)

## Error Responses

### 400 Bad Request

```json
{
  "detail": "Invalid input data"
}
```

### 401 Unauthorized

```json
{
  "detail": "Could not validate credentials"
}
```

### 403 Forbidden

```json
{
  "detail": "Not authorized to perform this action"
}
```

### 404 Not Found

```json
{
  "detail": "Project not found"
}
```

### 422 Validation Error

```json
{
  "detail": [
    {
      "loc": ["body", "email"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

### 429 Rate Limit Exceeded

```json
{
  "detail": "Rate limit exceeded. Please try again later.",
  "retry_after": 60
}
```

### 500 Internal Server Error

```json
{
  "detail": "Internal server error"
}
```

## Rate Limiting

- **Free Users**: 100 requests/minute
- **Pro Users**: 1000 requests/minute
- **Enterprise**: Unlimited

Response Headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1701234567
```

## Webhooks

ElecFlow supports webhooks for external integrations.

### Create Webhook

```http
POST /api/webhooks
Authorization: Bearer <token>
Content-Type: application/json

{
  "url": "https://your-app.com/webhook",
  "events": ["project.created", "project.validated"],
  "secret": "your-webhook-secret"
}
```

### Webhook Events

- `project.created`: Nouveau projet créé
- `project.updated`: Projet modifié
- `project.validated`: Projet validé
- `validation.failed`: Validation échouée
- `export.generated`: Export généré

### Webhook Payload

```json
{
  "event": "project.validated",
  "timestamp": "2025-02-05T10:00:00Z",
  "data": {
    "project_id": 1,
    "user_id": 42,
    "validation_result": {...}
  }
}
```

## Pagination

List endpoints support pagination:

```
GET /api/projects?skip=0&limit=50
```

Response Headers:
```
X-Total-Count: 150
X-Page: 1
X-Per-Page: 50
X-Total-Pages: 3
```

## SDK Examples

### Python

```python
import requests

base_url = "https://api.elecflow.io/api"
token = "your-access-token"

headers = {
    "Authorization": f"Bearer {token}",
    "Content-Type": "application/json"
}

response = requests.get(
    f"{base_url}/projects",
    headers=headers
)

projects = response.json()
```

### JavaScript

```javascript
const BASE_URL = 'https://api.elecflow.io/api';
const token = 'your-access-token';

const headers = {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
};

fetch(`${BASE_URL}/projects`, {
  headers
})
  .then(response => response.json())
  .then(projects => console.log(projects));
```

## OpenAPI/Swagger

Interactive API documentation available at:
```
https://api.elecflow.io/docs
```

OpenAPI spec:
```
https://api.elecflow.io/openapi.json
```

## Support

For API issues or questions:
- Email: api-support@elecflow.io
- Documentation: https://docs.elecflow.io
- Status: https://status.elecflow.io
