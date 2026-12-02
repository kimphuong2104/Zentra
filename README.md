# Mobile Tech Ecommerce

Monorepo khung cho sàn thương mại điện tử thiết bị di động và công nghệ cá nhân (laptop, điện thoại thông minh, máy tính bảng, phụ kiện), có chỗ cắm dịch vụ AI.

Bước này chỉ tạo cấu trúc thư mục và file cấu hình. Chưa có logic nghiệp vụ, giao diện, endpoint nghiệp vụ, hay pipeline AI.

## Kiến trúc

```
Zentra/
├── apps/web          Next.js (App Router) + TypeScript + Tailwind CSS
├── apps/api          NestJS + TypeScript + Prisma (modular monolith)
├── apps/ai-service   Python 3.11 + FastAPI
└── infra/            SQL khởi tạo Postgres và mẫu Nginx
```

| Thành phần | Vai trò |
| --- | --- |
| `web` | Storefront (trang chủ, sản phẩm, cấu hình, so sánh, giỏ hàng, thanh toán) và khu vực quản trị (sản phẩm, biến thể RAM/SSD/màu, tồn kho, đơn hàng). |
| `api` | Backend nghiệp vụ, chia module: auth, users, products, cart, orders, payments, ai-bridge. |
| `ai-service` | Dịch vụ tìm kiếm và trợ lý AI. Hiện chỉ có healthcheck; chat, search, ingestion là file placeholder. |
| `postgres` | PostgreSQL 16 kèm pgvector. Script `infra/init-db` bật `vector` và `pg_trgm`. |
| `redis` | Cache và hàng đợi sau này. |
| `infra/nginx` | Mẫu reverse proxy: `/api` tới NestJS, `/ai` tới FastAPI. Chưa được Compose khởi động. |

`ai-bridge` (NestJS) là nơi API sẽ gọi sang `ai-service`. Web gọi API qua `NEXT_PUBLIC_API_URL`.

## Chạy bằng Docker

Yêu cầu: Docker Compose v2.

```bash
cp .env.example .env
docker compose up --build
```

Trên PowerShell:

```powershell
Copy-Item .env.example .env
docker compose up --build
```

| Service | Địa chỉ trên máy host |
| --- | --- |
| Web | http://localhost:3000 |
| API | http://localhost:3001 |
| AI service | http://localhost:8000/health |
| Postgres | localhost:5432 |
| Redis | localhost:6379 |

Dừng stack: `docker compose down`. Dữ liệu Postgres nằm trong volume `postgres_data`.

## Phạm vi của khung này

- `apps/ai-service/app/main.py` chỉ tạo ứng dụng FastAPI và `GET /health`.
- Route Next.js tồn tại để giữ đúng bản đồ trang, và chưa render giao diện.
- Module NestJS chỉ là file khung (controller, service, module, `dto/`). Chưa có `main.ts`, nên container `api` chỉ biên dịch TypeScript, chưa lắng nghe HTTP.
- `schema.prisma` chỉ có `generator` và `datasource`, chưa có model.
- File trong `features/`, `services/`, `api/v1/` (ngoài healthcheck) chỉ mô tả vai trò, chưa có implementation.
