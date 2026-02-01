# Studio Portfolio Backend API

A production-ready backend API for a studio portfolio website built with Express.js, TypeScript, Prisma, and PostgreSQL.

## Features

- 🔐 **Admin Authentication** - JWT-based authentication with secure password hashing
- 📁 **Portfolio Management** - Full CRUD operations for portfolio items
- 🖼️ **Image Upload** - Single thumbnail and multiple portfolio images upload
- 🔄 **Image Processing** - Automatic resize, compression, and WebP conversion using Sharp
- 📝 **Validation** - Request validation using Zod
- 📖 **API Documentation** - Swagger/OpenAPI documentation
- 🏗️ **Clean Architecture** - Controller → Service → Repository pattern
- ✅ **Testing** - Unit and integration tests with Jest

## Tech Stack

- **Runtime**: Node.js >= 18
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Authentication**: JWT + bcrypt
- **Validation**: Zod
- **File Upload**: Multer + Sharp
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest + Supertest
- **Code Quality**: ESLint + Prettier

## Prerequisites

- Node.js >= 18
- PostgreSQL database
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/studio_portfolio?schema=public"
   JWT_SECRET="your-super-secret-jwt-key-change-in-production"
   JWT_EXPIRES_IN="7d"
   ADMIN_EMAIL="admin@studio.com"
   ADMIN_PASSWORD="Admin@123456"
   PORT=3000
   NODE_ENV="development"
   UPLOAD_DIR="uploads"
   ```

4. **Generate Prisma client**
   ```bash
   npm run prisma:generate
   ```

5. **Run database migrations**
   ```bash
   npm run prisma:migrate
   ```

6. **Seed admin user**
   ```bash
   npm run prisma:seed
   ```

7. **Start development server**
   ```bash
   npm run dev
   ```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint errors |
| `npm run format` | Format code with Prettier |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:migrate` | Run database migrations |
| `npm run prisma:seed` | Seed admin user |
| `npm run prisma:studio` | Open Prisma Studio |
| `npm test` | Run tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage |

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/login` | Admin login | No |
| GET | `/api/auth/me` | Get admin profile | Yes |
| POST | `/api/auth/refresh` | Refresh access token | Yes |

### Public Portfolio

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/portfolios` | Get all portfolios (paginated) | No |
| GET | `/api/portfolios/:id` | Get portfolio by ID | No |
| GET | `/api/portfolios/slug/:slug` | Get portfolio by slug | No |

### Admin Portfolio

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/admin/portfolios` | Create portfolio | Yes |
| PUT | `/api/admin/portfolios/:id` | Update portfolio | Yes |
| DELETE | `/api/admin/portfolios/:id` | Delete portfolio | Yes |

## API Documentation

Swagger documentation is available at:
```
http://localhost:3000/api-docs
```

## Portfolio Create/Update Request

```
POST /api/admin/portfolios
Content-Type: multipart/form-data
Authorization: Bearer <token>

Form Data:
- title: string (required, min 3 chars)
- slug: string (required, kebab-case)
- shortDescription: string (required)
- longDescription: string (required)
- portfolioUrl: string (required, valid URL)
- thumbnail: file (required for create, jpg/png/webp, max 2MB)
- portfolioImages: files[] (required for create, min 1, jpg/png/webp, max 5MB each)
```

## Image Processing

- **Thumbnail**: Resized to max 800px width, compressed, converted to WebP
- **Portfolio Images**: Resized to max 1920px width, compressed, converted to WebP
- **Allowed Types**: JPEG, PNG, WebP
- **Max Sizes**: Thumbnail 2MB, Portfolio Images 5MB each

## Project Structure

```
src/
├── app.ts                    # Express app configuration
├── server.ts                 # Server entry point
├── config/
│   ├── index.ts             # Configuration management
│   ├── database.ts          # Prisma client instance
│   └── swagger.ts           # Swagger configuration
├── controllers/
│   ├── auth.controller.ts   # Auth endpoints
│   └── portfolio.controller.ts
├── services/
│   ├── auth.service.ts      # Auth business logic
│   ├── portfolio.service.ts # Portfolio business logic
│   └── image.service.ts     # Image processing
├── middlewares/
│   ├── auth.middleware.ts   # JWT authentication
│   ├── error.middleware.ts  # Error handling
│   ├── upload.middleware.ts # File upload config
│   └── validate.middleware.ts
├── routes/
│   ├── auth.route.ts
│   ├── portfolio.route.ts
│   └── admin.portfolio.route.ts
├── validations/
│   ├── auth.validation.ts
│   └── portfolio.validation.ts
├── types/
│   ├── index.ts
│   └── express.d.ts
├── utils/
│   ├── asyncHandler.ts
│   ├── errors.ts
│   ├── fileHelper.ts
│   ├── response.ts
│   └── slug.ts
├── tests/
│   ├── setup.ts
│   ├── auth.service.test.ts
│   └── portfolio.integration.test.ts
└── uploads/
    ├── thumbnails/
    └── portfolio/
```

## Database Schema

```prisma
model Admin {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Portfolio {
  id               String           @id @default(uuid())
  title            String
  slug             String           @unique
  shortDescription String
  longDescription  String
  thumbnailPath    String
  portfolioUrl     String
  images           PortfolioImage[]
  createdAt        DateTime         @default(now())
  updatedAt        DateTime         @updatedAt
}

model PortfolioImage {
  id          String    @id @default(uuid())
  portfolioId String
  imagePath   String
  order       Int       @default(0)
  portfolio   Portfolio @relation(...)
}
```

## Error Handling

The API uses a centralized error handling approach with custom error classes:

- `BadRequestError` (400)
- `UnauthorizedError` (401)
- `ForbiddenError` (403)
- `NotFoundError` (404)
- `ConflictError` (409)
- `ValidationError` (422)
- `InternalServerError` (500)

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "code": "ERROR_CODE",
  "errors": {
    "field": ["error message"]
  }
}
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | - |
| `JWT_SECRET` | Secret key for JWT signing | - |
| `JWT_EXPIRES_IN` | JWT expiration time | `7d` |
| `ADMIN_EMAIL` | Admin email for seeding | `admin@studio.com` |
| `ADMIN_PASSWORD` | Admin password for seeding | `Admin@123456` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `UPLOAD_DIR` | Upload directory | `uploads` |
| `MAX_THUMBNAIL_SIZE` | Max thumbnail size (bytes) | `2097152` |
| `MAX_PORTFOLIO_IMAGE_SIZE` | Max portfolio image size (bytes) | `5242880` |

## Security Considerations

- Passwords are hashed using bcrypt (12 rounds)
- JWT tokens are used for authentication
- File uploads are validated for type and size
- Input validation using Zod
- Helmet middleware for security headers
- CORS configured for production

## License

ISC
