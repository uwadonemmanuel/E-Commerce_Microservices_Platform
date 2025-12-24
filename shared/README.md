# Shared Utilities

This directory contains shared utilities and middleware that can be used across all microservices.

## Utilities

- **logger.js** - Centralized logging utility
- **errors.js** - Custom error classes

## Middleware

- **errorHandler.js** - Global error handling middleware

## Usage

To use these in a service, you can copy them or create a symlink:

```javascript
const logger = require('../../shared/utils/logger');
const { ValidationError } = require('../../shared/utils/errors');
```


