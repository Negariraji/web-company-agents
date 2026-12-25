---
name: docker-node
description: Containerise a Node app safely. Use for deployment images.
---

1. Multi-stage build; production dependencies only.
2. Run as a non-root user.
3. Pin base image versions.
4. No secrets in the image or build args.
5. Add a health check.

Quality bar: The image is small and runs as non-root.
Common mistakes: Copying .env into the image.
