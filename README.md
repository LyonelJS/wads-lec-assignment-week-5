# LyonelSaputra — Assignment Log Book API

A RESTful API built with **Next.js 14 (App Router)** for managing an assignment log book.
Includes full CRUD operations, Swagger documentation, and input validation.

---

## Getting Started
```bash
npm install
npm run dev
```

API runs at: `http://localhost:3000/api/assignments`
Swagger Docs: `http://localhost:3000/docs`

---

## API Design Table

| # | Method | Endpoint                   | Description              | Request Body                                    | Success Response                  | Error Response                          |
|---|--------|----------------------------|--------------------------|------------------------------------------------|-----------------------------------|-----------------------------------------|
| 1 | GET    | `/api/assignments`         | Get all assignments      | —                                              | `200 OK` — Array of assignments   | —                                       |
| 2 | POST   | `/api/assignments`         | Create new assignment    | `{ title, subject, description, dueDate, status }` | `201 Created` — New assignment | `400 Bad Request` — Missing fields      |
| 3 | GET    | `/api/assignments/:id`     | Get assignment by ID     | —                                              | `200 OK` — Single assignment      | `404 Not Found`                         |
| 4 | PUT    | `/api/assignments/:id`     | Update assignment by ID  | Any of: `{ title, subject, description, dueDate, status }` | `200 OK` — Updated assignment | `400 Bad Request` / `404 Not Found` |
| 5 | DELETE | `/api/assignments/:id`     | Delete assignment by ID  | —                                              | `200 OK` — `{ message }`         | `404 Not Found`                         |

---

## Assignment Schema

| Field       | Type   | Required | Values                              |
|-------------|--------|----------|-------------------------------------|
| id          | string | auto     | Auto-generated (timestamp)          |
| title       | string | yes      | Any string                          |
| subject     | string | yes      | Any string                          |
| description | string | yes      | Any string                          |
| dueDate     | string | yes      | ISO date format `YYYY-MM-DD`        |
| status      | string | yes      | `pending` / `in-progress` / `completed` |
| createdAt   | string | auto     | ISO datetime                        |
| updatedAt   | string | auto     | ISO datetime                        |

---

## Test Scenarios

### ✅ Success Scenarios

**GET all assignments**
```
GET /api/assignments
→ 200 OK
```

**POST create assignment**
```
POST /api/assignments
Body: { "title": "New Assignment", "subject": "Math", "description": "Solve problems", "dueDate": "2025-04-01", "status": "pending" }
→ 201 Created
```

**GET assignment by ID**
```
GET /api/assignments/1
→ 200 OK
```

**PUT update assignment**
```
PUT /api/assignments/1
Body: { "status": "completed" }
→ 200 OK
```

**DELETE assignment**
```
DELETE /api/assignments/1
→ 200 OK { "message": "Assignment deleted successfully" }
```

---

### ❌ Error Scenarios

| Test Case | Request | Expected Response |
|-----------|---------|-------------------|
| Missing required fields | `POST /api/assignments` with empty body | `400` — `"Missing required fields: ..."` |
| Invalid status value | `POST` with `status: "done"` | `400` — `"Invalid status..."` |
| Assignment not found (GET) | `GET /api/assignments/999` | `404` — `"Assignment not found"` |
| Assignment not found (PUT) | `PUT /api/assignments/999` | `404` — `"Assignment not found"` |
| Assignment not found (DELETE) | `DELETE /api/assignments/999` | `404` — `"Assignment not found"` |
| No fields to update | `PUT /api/assignments/1` with empty body | `400` — `"Provide at least one field to update"` |
| Invalid JSON body | `POST` with malformed JSON | `400` — `"Invalid JSON body"` |