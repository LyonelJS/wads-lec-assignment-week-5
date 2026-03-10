"use client";
import { useEffect } from "react";
import SwaggerUI from "swagger-ui-react";
import "swagger-ui-react/swagger-ui.css";

export default function DocsPage() {
  useEffect(() => {
    // Suppress known swagger-ui-react strict mode warning
    const originalError = console.error;
    console.error = (...args) => {
      if (typeof args[0] === "string" && args[0].includes("UNSAFE_componentWillReceiveProps")) return;
      originalError(...args);
    };
    return () => { console.error = originalError; };
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <SwaggerUI url="/api/docs" />
    </div>
  );
}