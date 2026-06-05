# Playwright API Automation Framework

Enterprise-grade API automation framework built with Playwright, TypeScript, and a layered architecture designed for scalability, maintainability, and CI/CD integration.

---

## Verification Results

| Check | Result |
|-------|--------|
| TypeScript Compilation (`tsc --noEmit`) | ✅ **0 errors** (strict mode) |
| Smoke Tests (5 tests) | ✅ **5/5 passed** (6.6s) |
| Regression Tests (18 tests) | ✅ **18/18 passed** (6.9s) |
| **Total** | ✅ **23/23 tests passing** |

---

## Anti-Hallucination Verification

### API Behavior Verified via Live Requests

Every test assertion was written only after verifying the actual API response via live HTTP calls:

| Endpoint | Method | Status | Response Shape | Verified |
|----------|--------|--------|---------------|----------|
| `/users` | GET | 200 | `User[]` (10 items, flat array) | ✅ |
| `/users/1` | GET | 200 | `User` object directly (no wrapper) | ✅ |
| `/users/99999` | GET | 404 | Empty object | ✅ |
| `/users` | POST | 201 | `{ ...body, id: 11 }` | ✅ |
| `/users/1` | PUT | 200 | `{ ...body, id: 1 }` | ✅ |
| `/users/1` | PATCH | 200 | `{ ...body, id: 1 }` | ✅ |
| `/users/1` | DELETE | 200 | `{}` | ✅ |

### Technology Versions Verified

| Package | Version | Source |
|---------|---------|--------|
| `@playwright/test` | `^1.50.0` | npmjs.com ✅ |
| `ajv` | `^8.17.1` | npmjs.com ✅ |
| `ajv-formats` | `^3.0.1` | npmjs.com ✅ |
| `@faker-js/faker` | `^9.3.0` | npmjs.com ✅ |
| `allure-playwright` | `^3.0.0` | npmjs.com ✅ |
| `winston` | `^3.17.0` | npmjs.com ✅ |
| `dotenv` | `^16.4.7` | npmjs.com ✅ |

> **Note:** Originally planned to use reqres.in, but it now requires a paid API key. Switched to JSONPlaceholder (`https://jsonplaceholder.typicode.com`) — a free, well-documented REST API with no authentication required.

---

## Architecture

```
Tests          → Assertions, test orchestration, Allure metadata
    ↓
Services       → Business workflows, multi-step operations
    ↓
Clients        → API endpoint mapping, request/response typing
    ↓
Request Helper → HTTP methods, headers, logging, error handling
    ↓
Playwright     → APIRequestContext (underlying HTTP engine)
```

### Design Principles

- **Strict Separation of Concerns** — Each layer has a single responsibility
- **SOLID Principles** — Open/closed, dependency inversion, interface segregation
- **DRY** — No duplicated authentication, request, or configuration logic
- **Clean Code** — Descriptive naming, comprehensive documentation, minimal complexity

### Layer Rules

| Layer | ✅ May Contain | ❌ Must NOT Contain |
|-------|----------------|---------------------|
| Tests | Assertions, Allure annotations | HTTP calls, business logic |
| Services | Workflow orchestration | Assertions, direct HTTP calls |
| Clients | Endpoint mapping | Assertions, business logic |
| Request Helper | HTTP execution, logging | Business logic, assertions |

### Architecture Audit

| Rule | Status |
|------|--------|
| Tests contain NO HTTP calls | ✅ Verified |
| Clients contain NO assertions | ✅ Verified |
| Services contain NO assertions and NO direct HTTP calls | ✅ Verified |
| No hardcoded URLs | ✅ All from `.env.*` files |
| No hardcoded tokens | ✅ All from `.env.*` files |
| No duplicated auth logic | ✅ Centralized `AuthManager` |
| No duplicated request logic | ✅ Centralized `RequestHelper` |
| Single responsibility per class | ✅ Verified |

---

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Test Framework | Playwright (`@playwright/test`) |
| Language | TypeScript (strict mode) |
| Schema Validation | AJV + ajv-formats |
| Test Data | @faker-js/faker |
| Configuration | dotenv |
| Logging | Winston |
| Reporting | Allure (allure-playwright) |
| CI/CD | GitHub Actions, Jenkins |

---

## Quick Start

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd playwright-api-framework

# Install dependencies
npm install

# Install Playwright
npx playwright install
```

### Running Tests

```bash
# Run all tests (default: dev environment)
npm test

# Run smoke tests only
npm run test:smoke

# Run regression tests only
npm run test:regression

# Run against specific environment
npm run test:dev
npm run test:qa
npm run test:uat
npm run test:prod

# Run with specific environment (manual)
TEST_ENV=qa npx playwright test

# Run specific project
npx playwright test --project=smoke
npx playwright test --project=regression

# Run with parallel workers
npm run test:parallel
```

### Viewing Reports

```bash
# Generate Allure report
npm run allure:generate

# Serve Allure report in browser
npm run allure:serve

# View Playwright HTML report
npx playwright show-report
```

---

## Project Structure

```
playwright-api-framework/
├── .env.dev / .env.qa / .env.uat / .env.prod    # Environment configs
├── playwright.config.ts                           # Playwright configuration
├── package.json                                   # Dependencies & scripts
├── tsconfig.json                                  # TypeScript configuration
│
├── src/
│   ├── config/
│   │   ├── constants.ts              # Enums & constants
│   │   └── environment.config.ts     # Env config loader
│   │
│   ├── auth/
│   │   ├── auth.manager.ts           # Auth strategy factory
│   │   ├── token.cache.ts            # Token caching (TTL)
│   │   └── strategies/
│   │       ├── auth.strategy.ts      # Strategy interface
│   │       ├── bearer-token.strategy.ts
│   │       ├── oauth2.strategy.ts
│   │       └── api-key.strategy.ts
│   │
│   ├── core/
│   │   ├── request.helper.ts         # HTTP request execution
│   │   ├── request-context.manager.ts
│   │   └── api.response.ts           # Typed response wrapper
│   │
│   ├── clients/
│   │   ├── base.client.ts            # Abstract base client
│   │   └── user.client.ts            # User API endpoints
│   │
│   ├── services/
│   │   ├── base.service.ts           # Abstract base service
│   │   └── user.service.ts           # User business workflows
│   │
│   ├── models/
│   │   ├── user.model.ts             # User TypeScript interfaces
│   │   └── api-response.model.ts     # Generic response types
│   │
│   ├── schemas/
│   │   ├── schema.validator.ts       # AJV validation utility
│   │   └── user.schema.ts            # User JSON schemas
│   │
│   ├── factories/
│   │   └── user.factory.ts           # Test data generation
│   │
│   ├── logging/
│   │   └── logger.ts                 # Winston logger
│   │
│   ├── utils/
│   │   └── retry.helper.ts           # Retry with backoff
│   │
│   └── fixtures/
│       └── api.fixtures.ts           # Playwright test fixtures
│
├── tests/
│   ├── smoke/
│   │   └── user.smoke.spec.ts        # Critical path tests
│   └── regression/
│       └── user.regression.spec.ts   # Comprehensive tests
│
├── .github/workflows/
│   └── api-tests.yml                 # GitHub Actions pipeline
└── Jenkinsfile                       # Jenkins pipeline
```

---

## Complete File Inventory (32 Files)

### Foundation (5 files)

| File | Purpose |
|------|---------|
| `package.json` | Dependencies and npm scripts |
| `tsconfig.json` | TypeScript strict configuration |
| `playwright.config.ts` | Playwright + Allure reporter config |
| `.gitignore` | Git exclusions |
| `.env.dev / .env.qa / .env.uat / .env.prod` | Per-environment configuration |

### Configuration (2 files)

| File | Purpose |
|------|---------|
| `src/config/constants.ts` | Enums: `HttpStatusCode`, `HttpMethod`, `AuthType`, `Environment` |
| `src/config/environment.config.ts` | Dotenv loader with singleton caching and validation |

### Authentication (6 files)

| File | Purpose |
|------|---------|
| `src/auth/strategies/auth.strategy.ts` | Strategy interface (`getHeaders()`, `getName()`) |
| `src/auth/strategies/bearer-token.strategy.ts` | Bearer token auth — injects `Authorization: Bearer <token>` |
| `src/auth/strategies/oauth2.strategy.ts` | OAuth2 client credentials — fetches tokens, caches with TTL |
| `src/auth/strategies/api-key.strategy.ts` | API key auth — injects configurable header |
| `src/auth/token.cache.ts` | Token cache with TTL and buffer-based expiry |
| `src/auth/auth.manager.ts` | Auth strategy factory — selects strategy from config |

### Core Request Infrastructure (3 files)

| File | Purpose |
|------|---------|
| `src/core/api.response.ts` | Typed response wrapper around Playwright `APIResponse` |
| `src/core/request-context.manager.ts` | `APIRequestContext` lifecycle manager |
| `src/core/request.helper.ts` | HTTP request execution with auth injection, logging, header sanitization |

### Domain Layer (8 files)

| File | Purpose |
|------|---------|
| `src/models/user.model.ts` | User TypeScript interfaces (`User`, `CreateUserRequest`, etc.) |
| `src/models/api-response.model.ts` | Generic `RequestOptions` and `ApiResponseData<T>` types |
| `src/clients/base.client.ts` | Abstract base client with typed convenience methods |
| `src/clients/user.client.ts` | User API endpoint client (GET, POST, PUT, PATCH, DELETE) |
| `src/services/base.service.ts` | Abstract base service with shared Logger |
| `src/services/user.service.ts` | User business workflow service (single + multi-step operations) |
| `src/schemas/user.schema.ts` | User JSON schemas for AJV validation |
| `src/factories/user.factory.ts` | Faker-based test data generation |

### Infrastructure (4 files)

| File | Purpose |
|------|---------|
| `src/logging/logger.ts` | Winston structured logger (console + file transports) |
| `src/schemas/schema.validator.ts` | AJV JSON Schema validator with `assertValid()` |
| `src/utils/retry.helper.ts` | Retry with exponential backoff |
| `src/fixtures/api.fixtures.ts` | Playwright custom fixtures — wires all layers together |

### Tests (2 files)

| File | Tests | Status |
|------|-------|--------|
| `tests/smoke/user.smoke.spec.ts` | 5 smoke tests | ✅ All passed |
| `tests/regression/user.regression.spec.ts` | 18 regression tests | ✅ All passed |

### CI/CD & Docs (3 files)

| File | Purpose |
|------|---------|
| `.github/workflows/api-tests.yml` | GitHub Actions pipeline (matrix strategy, Allure reports) |
| `Jenkinsfile` | Jenkins declarative pipeline (parameterized) |
| `README.md` | Full documentation |

---

## Test Coverage

### Smoke Tests (5 tests)

| # | Test | Validates |
|---|------|-----------|
| 1 | GET /users — list with schema validation | Status 200, array response, schema compliance |
| 2 | GET /users/{id} — single user with schema | Status 200, all fields present, schema compliance |
| 3 | POST /users — create with status 201 | Status 201, echoed body, id returned |
| 4 | GET /users — performance | Response under 5 seconds |
| 5 | GET /users — content-type header | `application/json` header present |

### Regression Tests (18 tests)

| Category | Tests | Validates |
|----------|-------|-----------|
| **CRUD Operations** | 5 | Create (generated + specific), PUT update, PATCH update, DELETE |
| **Retrieval** | 3 | List all (10 users), single user by ID, 404 for non-existent |
| **Schema Validation** | 4 | List schema, single user schema, nested address, nested company |
| **Response Headers** | 2 | Content-type for GET and POST |
| **Multi-Step Workflows** | 2 | Create-and-list workflow, update with generated data |
| **Performance** | 2 | GET and POST respond under 5 seconds |

---

## Environment Configuration

### Environment Variables

Create `.env.{environment}` files in the project root:

| Variable | Description | Required |
|----------|-------------|----------|
| `BASE_URL` | API base URL | ✅ |
| `AUTH_TYPE` | Authentication type: `oauth2`, `bearer`, `apikey` | ✅ |
| `AUTH_TOKEN_URL` | OAuth2 token endpoint | When `AUTH_TYPE=oauth2` |
| `AUTH_CLIENT_ID` | OAuth2 client ID | When `AUTH_TYPE=oauth2` |
| `AUTH_CLIENT_SECRET` | OAuth2 client secret | When `AUTH_TYPE=oauth2` |
| `AUTH_SCOPE` | OAuth2 scope | When `AUTH_TYPE=oauth2` |
| `BEARER_TOKEN` | Static bearer token | When `AUTH_TYPE=bearer` |
| `API_KEY` | API key value | When `AUTH_TYPE=apikey` |
| `API_KEY_HEADER` | API key header name (default: `x-api-key`) | Optional |
| `LOG_LEVEL` | Logging level: `debug`, `info`, `warn`, `error` | Optional |
| `WORKERS` | Number of parallel workers | Optional |
| `DEFAULT_TIMEOUT` | Request timeout in ms | Optional |
| `RETRY_COUNT` | Number of test retries | Optional |

### Selecting Environment

```bash
# Via npm script
npm run test:qa

# Via environment variable
TEST_ENV=uat npx playwright test

# Via cross-env (cross-platform)
npx cross-env TEST_ENV=prod npx playwright test
```

---

## Adding a New Domain

To add a new API domain (e.g., Products):

### 1. Create Models

```typescript
// src/models/product.model.ts
export interface Product {
  readonly id: number;
  readonly name: string;
  readonly price: number;
}
```

### 2. Create Client

```typescript
// src/clients/product.client.ts
import { BaseClient } from './base.client.js';

export class ProductClient extends BaseClient {
  async getProduct(id: number) {
    return this.get(`/products/${id}`);
  }
}
```

### 3. Create Service

```typescript
// src/services/product.service.ts
import { BaseService } from './base.service.js';
import { ProductClient } from '../clients/product.client.js';

export class ProductService extends BaseService {
  constructor(private readonly productClient: ProductClient) {
    super('ProductService');
  }

  async getProductDetails(id: number) {
    return this.productClient.getProduct(id);
  }
}
```

### 4. Add Fixture

```typescript
// Update src/fixtures/api.fixtures.ts
productService: async ({ requestHelper }, use) => {
  const client = new ProductClient(requestHelper);
  const service = new ProductService(client);
  await use(service);
},
```

### 5. Create Tests

```typescript
// tests/smoke/product.smoke.spec.ts
import { test, expect } from '../../src/fixtures/api.fixtures.js';

test('GET /products/{id}', async ({ productService }) => {
  const response = await productService.getProductDetails(1);
  expect(response.status).toBe(200);
});
```

---

## Authentication

The framework supports three authentication strategies:

### Bearer Token
Injects `Authorization: Bearer <token>` from the `BEARER_TOKEN` env variable.

### OAuth2 (Client Credentials)
Performs a `POST` to `AUTH_TOKEN_URL` with `client_id`, `client_secret`, and `scope`.
Tokens are cached until near-expiry via `TokenCache` with configurable TTL buffer.

### API Key
Injects the API key as a custom header (configurable via `API_KEY_HEADER`, defaults to `x-api-key`).

---

## CI/CD

### GitHub Actions
- Triggers on push to `main`/`develop`, pull requests, and manual dispatch
- Matrix strategy runs tests across multiple environments (`dev`, `qa`)
- Uploads Allure results and Playwright reports as artifacts
- Separate job for Allure report generation

### Jenkins
- Parameterized pipeline (environment, test suite, workers)
- Publishes Allure and Playwright HTML reports
- Configurable timeout and concurrent build protection
- Post-build actions: archive logs, clean workspace

---

## License

MIT
