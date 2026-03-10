import fs from "fs";
import path from "path";

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  description: string;
  dueDate: string;
  status: "pending" | "in-progress" | "completed";
  createdAt: string;
  updatedAt: string;
}

const FILE = path.join(process.cwd(), "data.json");

function load(): Assignment[] {
  try {
    if (fs.existsSync(FILE)) return JSON.parse(fs.readFileSync(FILE, "utf-8"));
  } catch {}
  return [];
}

function save(data: Assignment[]) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

export function getAll(): Assignment[] {
  return load();
}

export function getById(id: string): Assignment | undefined {
  return load().find((a) => a.id === id);
}

export function create(data: Omit<Assignment, "id" | "createdAt" | "updatedAt">): Assignment {
  const assignments = load();
  const newAssignment: Assignment = {
    ...data,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  assignments.push(newAssignment);
  save(assignments);
  return newAssignment;
}

export function update(id: string, data: Partial<Omit<Assignment, "id" | "createdAt">>): Assignment | null {
  const assignments = load();
  const index = assignments.findIndex((a) => a.id === id);
  if (index === -1) return null;
  assignments[index] = {
    ...assignments[index],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  save(assignments);
  return assignments[index];
}

export function remove(id: string): boolean {
  const assignments = load();
  const index = assignments.findIndex((a) => a.id === id);
  if (index === -1) return false;
  assignments.splice(index, 1);
  save(assignments);
  return true;
}