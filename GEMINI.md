# Content Service

The Content Service is a core microservice for the content sharing platform, responsible for managing metadata and lifecycle events for different types of content (currently text and video).

## Architecture & Technologies

- **Runtime:** Node.js with TypeScript
- **Web Framework:** Express.js
- **Database:** MongoDB (via Mongoose)
  - Uses [Discriminators](https://mongoosejs.com/docs/discriminators.html) to handle multiple content types in a single collection (`contents`).
- **Messaging:** Kafka (via kafkajs)
  - Consumes `video.uploaded` and `video.transcoded` events to update video content status.
- **Storage:** AWS S3 (via @aws-sdk/client-s3)
  - Used for storing video files and generating presigned upload URLs.
- **Logging:** Winston
- **Infrastructure:** Docker & Helm (Kubernetes)
- **Testing:** Jest with [Testcontainers](https://testcontainers.com/) for isolated MongoDB integration tests.

## Key Components

- `src/app.ts` & `src/index.ts`: Application entry point and server setup.
- `src/route.ts`: Defines the API routes under the `/content` prefix.
- `src/controllers/`: Request handlers, delegating to type-specific handlers (text/video).
- `src/services/`: Business logic layer.
  - `video.service.ts`: Handles video metadata, S3 URL generation, and status updates.
  - `text.service.ts`: Handles text-based content.
- `src/consumers/`: Kafka event handlers.
- `src/model/Content.ts`: Mongoose schemas and discriminators.
- `src/config.ts`: Configuration management, supporting both environment variables and secret files (mounted in Kubernetes).

## Getting Started

### Prerequisites

- Node.js (v24+)
- Docker (for running tests with Testcontainers)
- MongoDB and Kafka (for local development)

### Commands

- **Install dependencies:** `npm install`
- **Development mode:** `npm run dev` (starts server with nodemon)
- **Build:** `npm run build` (compiles TypeScript to `dist/`)
- **Start:** `npm run start` (runs the compiled application)
- **Test:** `npm run test` (runs integration tests)

## API Endpoints

All endpoints are prefixed with `/content`.

- `GET /content/count?type=<type>`: Get the count of content items by type.
- `GET /content/list?type=<type>`: List content items by type.
- `GET /content/:id`: Get content details by ID.
- `POST /content/`: Create new content (type specified in body).

## Kafka Events

The service listens for the following topics:

- `video.uploaded`: Triggered when a video is successfully uploaded to S3. Updates `upload_completed_at`.
- `video.transcoded`: Triggered when video transcoding is complete. Updates `video_url` to the transcoded HLS playlist and sets `transcode_completed_at`.

## Development Conventions

- **Configuration:** Always use `src/config.ts`. It handles loading secrets from the filesystem in production/staging environments.
- **Error Handling:** Use try-catch blocks in controllers and log errors using the `logger`.
- **Testing:** New features should include integration tests in `test/integration/`. Use `testcontainers` to ensure a clean MongoDB state for each test run.
- **Types:** Strictly use TypeScript types for all data structures and function signatures.
