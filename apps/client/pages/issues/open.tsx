import React from "react";

const mockTickets = [
  {
    id: "1",
    title: "Sample Open Issue 1",
    priority: "high",
    isComplete: false,
    assignedTo: { name: "Guest User" },
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Sample Open Issue 2",
    priority: "normal",
    isComplete: false,
    assignedTo: null,
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Sample Open Issue 3",
    priority: "low",
    isComplete: false,
    assignedTo: { name: "John Doe" },
    createdAt: new Date().toISOString(),
  },
];

export default function OpenIssuesPage() {
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold">Open Issues</h1>

      <ul className="mt-4 space-y-2">
        {mockTickets.map((ticket) => (
          <li key={ticket.id} className="rounded border p-2">
            <div className="font-medium">{ticket.title}</div>
            <div className="text-sm text-muted-foreground">
              Priority: {ticket.priority}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
