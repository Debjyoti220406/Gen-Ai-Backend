# AI Backend API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require a JWT token that is automatically set as an HTTP-only cookie upon login/registration. The token is valid for 7 days.

**Headers (if needed for requests):**
```
Authorization: Bearer <token>
```

---

## 📋 Table of Contents
1. [Authentication Endpoints](#authentication-endpoints)
2. [AI Endpoints](#ai-endpoints)
3. [Response Format](#response-format)
4. [Error Handling](#error-handling)

---

## Authentication Endpoints

### 1. Register User

**Endpoint:**
```
POST /auth/register
```

**Description:** Create a new user account

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

**Request Body Parameters:**
| Parameter | Type | Required | Validation |
|-----------|------|----------|-----------|
| name | string | Yes | Min 2 characters |
| email | string | Yes | Valid email format |
| password | string | Yes | Min 8 chars, 1 uppercase, 1 lowercase, 1 number |

**Success Response (200):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Email already exists",
  "statusCode": 400
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePassword123"
  }'
```

---

### 2. Login User

**Endpoint:**
```
POST /auth/login
```

**Description:** Login with email and password

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

**Request Body Parameters:**
| Parameter | Type | Required |
|-----------|------|----------|
| email | string | Yes |
| password | string | Yes |

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid credentials",
  "statusCode": 401
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePassword123"
  }' \
  -c cookies.txt
```

---

### 3. Logout User

**Endpoint:**
```
POST /auth/logout
```

**Description:** Logout and clear authentication token

**Request Body:**
```json
{}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logout successful",
  "data": {}
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/auth/logout \
  -b cookies.txt
```

---

### 4. Get Current User

**Endpoint:**
```
GET /auth/me
```

**Description:** Get currently authenticated user's information

**Authentication:** ✅ Required

**Success Response (200):**
```json
{
  "success": true,
  "message": "User fetched successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Not authenticated",
  "statusCode": 401
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -b cookies.txt
```

---

### 5. Change Password

**Endpoint:**
```
PATCH /auth/change-password
```

**Description:** Change user's password

**Authentication:** ✅ Required

**Request Body:**
```json
{
  "currentPassword": "SecurePassword123",
  "newPassword": "NewSecurePassword456"
}
```

**Request Body Parameters:**
| Parameter | Type | Required | Validation |
|-----------|------|----------|-----------|
| currentPassword | string | Yes | Must match current password |
| newPassword | string | Yes | Min 8 chars, 1 uppercase, 1 lowercase, 1 number |

**Success Response (200):**
```json
{
  "success": true,
  "message": "Password changed successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Current password is incorrect",
  "statusCode": 401
}
```

**cURL Example:**
```bash
curl -X PATCH http://localhost:5000/api/auth/change-password \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "currentPassword": "SecurePassword123",
    "newPassword": "NewSecurePassword456"
  }'
```

---

## AI Endpoints

### 1. Get AI Providers

**Endpoint:**
```
GET /ai/providers
```

**Description:** Get list of available AI providers and their health status

**Authentication:** ❌ Not Required

**Success Response (200):**
```json
{
  "success": true,
  "message": "AI providers fetched successfully",
  "data": {
    "providers": [
      {
        "name": "ollama",
        "status": "active",
        "model": "llama2"
      },
      {
        "name": "sarvam",
        "status": "active",
        "model": "sarvam-2-13b"
      },
      {
        "name": "grok",
        "status": "active",
        "model": "grok-1"
      }
    ]
  }
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/ai/providers
```

---

### 2. Chat with AI

**Endpoint:**
```
POST /ai/chat
```

**Description:** Send a prompt to an AI provider and get a response

**Authentication:** ✅ Required

**Request Body:**
```json
{
  "provider": "ollama",
  "prompt": "What is the capital of France?",
  "model": "llama2",
  "systemPrompt": "You are a helpful assistant.",
  "temperature": 0.7,
  "topP": 0.9,
  "maxTokens": 500,
  "stream": false
}
```

**Request Body Parameters:**
| Parameter | Type | Required | Default | Validation |
|-----------|------|----------|---------|-----------|
| provider | string | No | "ollama" | "sarvam", "ollama", "grok" |
| prompt | string | Yes | - | Min 1 character |
| model | string | No | - | Provider-specific model name |
| systemPrompt | string | No | - | System instruction for AI |
| temperature | number | No | - | 0-2, controls randomness |
| topP | number | No | - | 0-1, nucleus sampling |
| maxTokens | number | No | - | Positive integer |
| stream | boolean | No | false | Enable streaming response |

**Success Response (200):**
```json
{
  "success": true,
  "message": "AI response generated successfully",
  "data": {
    "reply": "The capital of France is Paris. It is located in the north-central part of the country and is the largest city in France.",
    "provider": "ollama",
    "model": "llama2",
    "status": "success"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Provider not available",
  "statusCode": 400
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Not authenticated",
  "statusCode": 401
}
```

**cURL Examples:**

**Basic request with Ollama:**
```bash
curl -X POST http://localhost:5000/api/ai/chat \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "provider": "ollama",
    "prompt": "What is the capital of France?"
  }'
```

**Advanced request with Sarvam:**
```bash
curl -X POST http://localhost:5000/api/ai/chat \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "provider": "sarvam",
    "prompt": "Explain quantum computing in simple terms",
    "model": "sarvam-2-13b",
    "systemPrompt": "You are an expert in physics and can explain complex concepts simply.",
    "temperature": 0.8,
    "topP": 0.95,
    "maxTokens": 1000
  }'
```

**Request with Grok:**
```bash
curl -X POST http://localhost:5000/api/ai/chat \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "provider": "grok",
    "prompt": "Tell me a joke about programming",
    "temperature": 0.9,
    "maxTokens": 300
  }'
```

---

## Response Format

### Success Response Structure
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    "key": "value"
  }
}
```

### Error Response Structure
```json
{
  "success": false,
  "message": "Error description",
  "statusCode": 400
}
```

---

## Error Handling

### Common HTTP Status Codes

| Status Code | Description | Common Causes |
|-------------|-------------|---------------|
| 200 | OK | Request successful |
| 400 | Bad Request | Invalid input, validation errors |
| 401 | Unauthorized | Missing/invalid authentication |
| 404 | Not Found | Endpoint/resource not found |
| 500 | Server Error | Unexpected server error |

### Common Error Messages

| Error | Status | Cause | Solution |
|-------|--------|-------|----------|
| Invalid credentials | 401 | Wrong email or password | Check credentials |
| Email already exists | 400 | Email already registered | Use different email |
| Not authenticated | 401 | Missing/expired token | Login first |
| Provider not available | 400 | AI provider is down | Check provider status |
| Validation failed | 400 | Invalid request data | Check request format |

---

## Testing Flow

### Complete User Journey Example

1. **Register a new user:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Smith",
    "email": "alice@example.com",
    "password": "Password123"
  }' \
  -c cookies.txt
```

2. **Check available AI providers:**
```bash
curl -X GET http://localhost:5000/api/ai/providers
```

3. **Chat with AI (authenticated):**
```bash
curl -X POST http://localhost:5000/api/ai/chat \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "provider": "ollama",
    "prompt": "What is machine learning?"
  }'
```

4. **Get current user info:**
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -b cookies.txt
```

5. **Change password:**
```bash
curl -X PATCH http://localhost:5000/api/auth/change-password \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "currentPassword": "Password123",
    "newPassword": "NewPassword456"
  }'
```

6. **Logout:**
```bash
curl -X POST http://localhost:5000/api/auth/logout \
  -b cookies.txt
```

---

## Notes

- Tokens are stored in HTTP-only cookies and are automatically sent with each request
- All timestamps are in ISO 8601 format
- The API supports CORS for frontend integration
- Request validation is done using Zod schemas
- Passwords must contain at least one uppercase letter, one lowercase letter, and one number
- AI providers can be selected based on availability and use case
