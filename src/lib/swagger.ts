import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "YourName Assignment Log Book API",
      version: "1.0.0",
      description: "A REST API for managing assignment log book entries",
      contact: {
        name: "YourName",
        email: "yourname@email.com",
      },
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Development server",
      },
    ],
    components: {
      schemas: {
        Assignment: {
          type: "object",
          properties: {
            id: { type: "string", example: "1" },
            title: { type: "string", example: "REST API Design" },
            subject: { type: "string", example: "Web Development" },
            description: { type: "string", example: "Build a REST API using Next.js" },
            dueDate: { type: "string", format: "date", example: "2025-04-01" },
            status: {
              type: "string",
              enum: ["pending", "in-progress", "completed"],
              example: "pending",
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        CreateAssignmentInput: {
          type: "object",
          required: ["title", "subject", "description", "dueDate", "status"],
          properties: {
            title: { type: "string", example: "REST API Design" },
            subject: { type: "string", example: "Web Development" },
            description: { type: "string", example: "Build a REST API using Next.js" },
            dueDate: { type: "string", format: "date", example: "2025-04-01" },
            status: {
              type: "string",
              enum: ["pending", "in-progress", "completed"],
              example: "pending",
            },
          },
        },
        UpdateAssignmentInput: {
          type: "object",
          properties: {
            title: { type: "string", example: "Updated Title" },
            subject: { type: "string", example: "Web Development" },
            description: { type: "string", example: "Updated description" },
            dueDate: { type: "string", format: "date", example: "2025-04-15" },
            status: {
              type: "string",
              enum: ["pending", "in-progress", "completed"],
              example: "completed",
            },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            error: { type: "string", example: "Assignment not found" },
          },
        },
        SuccessMessage: {
          type: "object",
          properties: {
            message: { type: "string", example: "Assignment deleted successfully" },
          },
        },
      },
    },
    paths: {
      "/api/assignments": {
        get: {
          tags: ["Assignments"],
          summary: "Get all assignments",
          description: "Returns a list of all assignments",
          responses: {
            "200": {
              description: "List of assignments",
              content: {
                "application/json": {
                  schema: {
                    type: "array",
                    items: { $ref: "#/components/schemas/Assignment" },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ["Assignments"],
          summary: "Create a new assignment",
          description: "Creates a new assignment entry",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CreateAssignmentInput" },
              },
            },
          },
          responses: {
            "201": {
              description: "Assignment created successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Assignment" },
                },
              },
            },
            "400": {
              description: "Bad request — missing required fields",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
      "/api/assignments/{id}": {
        get: {
          tags: ["Assignments"],
          summary: "Get assignment by ID",
          description: "Returns a single assignment by its ID",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "The assignment ID",
            },
          ],
          responses: {
            "200": {
              description: "Assignment found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Assignment" },
                },
              },
            },
            "404": {
              description: "Assignment not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        put: {
          tags: ["Assignments"],
          summary: "Update an assignment",
          description: "Updates an existing assignment by its ID",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "The assignment ID",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateAssignmentInput" },
              },
            },
          },
          responses: {
            "200": {
              description: "Assignment updated successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Assignment" },
                },
              },
            },
            "400": {
              description: "No fields provided to update",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            "404": {
              description: "Assignment not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        delete: {
          tags: ["Assignments"],
          summary: "Delete an assignment",
          description: "Deletes an assignment by its ID",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "The assignment ID",
            },
          ],
          responses: {
            "200": {
              description: "Assignment deleted successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/SuccessMessage" },
                },
              },
            },
            "404": {
              description: "Assignment not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: [],
};

export const swaggerSpec = swaggerJsdoc(options);