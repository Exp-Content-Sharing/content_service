# Content Service - Content Sharing Platform

The Content Service is a core microservice for the content sharing platform, responsible for managing metadata and lifecycle events for different types of content (currently text and video).

## Architecture & Technologies

- **Runtime:** Node.js with TypeScript
- **Web Framework:** Express.js
- **Database:** MongoDB (via Mongoose)
- **Messaging:** Kafka (via kafkajs)
- **Storage:** AWS S3 (via @aws-sdk/client-s3)
- **Logging:** Winston
- **Infrastructure:** Docker & Helm (Kubernetes)
- **Testing:** Jest with [Testcontainers](https://testcontainers.com/) for isolated MongoDB integration tests.

## Key Components

- `src/app.ts` & `src/index.ts`: Application entry point and server setup.
- `src/route.ts`: Defines the API routes under the `/content` prefix.
- `src/controllers/`: Request handlers, delegating to type-specific handlers (text/video).
- `src/services/`: Business logic layer.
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
- **Development mode:** `npm run dev`
- **Build:** `npm run build`
- **Start:** `npm run start`
- **Test:** `npm run test`

## Kafka Events

The service listens for the following topics:
- `video.uploaded`: Triggered when a video is successfully uploaded to S3. Updates `upload_completed_at`.
- `video.transcoded`: Triggered when video transcoding is complete. Updates `video_url` to the transcoded HLS playlist and sets `transcode_completed_at`.

## Development Conventions

- **Configuration:** Always use `src/config.ts`.
- **Error Handling:** Use try-catch blocks in controllers and log errors using the `logger`.
- **Testing:** New features should include integration tests in `test/integration/`.
- **Types:** Strictly use TypeScript types for all data structures and function signatures.
