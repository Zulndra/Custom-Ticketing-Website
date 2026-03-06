import { Ticket } from '@/shadcn/types/tickets';
import { useEffect, useState } from 'react';

export function useTicketFilters(tickets: Ticket[] = []) {
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(() => {
    const saved = localStorage.getItem("all_selectedStatuses");
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedAssignees, setSelectedAssignees] = useState<string[]>(() => {
    const saved = localStorage.getItem("all_selectedAssignees");
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedClients, setSelectedClients] = useState<string[]>(() => {
    const saved = localStorage.getItem("all_selectedClients");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("all_selectedStatuses", JSON.stringify(selectedStatuses));
    localStorage.setItem("all_selectedAssignees", JSON.stringify(selectedAssignees));
    localStorage.setItem("all_selectedClients", JSON.stringify(selectedClients));
  }, [selectedStatuses, selectedAssignees, selectedClients]);

  const handleStatusToggle = (status: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  };

  const handleAssigneeToggle = (assignee: string) => {
    setSelectedAssignees((prev) =>
      prev.includes(assignee) ? prev.filter((a) => a !== assignee) : [...prev, assignee]
    );
  };

  const handleClientToggle = (client: string) => {
    setSelectedClients((prev) =>
      prev.includes(client) ? prev.filter((c) => c !== client) : [...prev, client]
    );
  };

  const clearFilters = () => {
    setSelectedStatuses([]);
    setSelectedAssignees([]);
    setSelectedClients([]);
  };

  const filteredTickets = tickets.filter((ticket: any) => {
    const statusMatch =
      selectedStatuses.length === 0 ||
      selectedStatuses.includes(ticket.isComplete ? "closed" : "open");
    const assigneeMatch =
      selectedAssignees.length === 0 ||
      (ticket.engineers && ticket.engineers.length > 0
        ? ticket.engineers.some((e: any) => selectedAssignees.includes(e.name))
        : ticket.assignedTo
        ? selectedAssignees.includes(ticket.assignedTo.name)
        : selectedAssignees.includes("Unassigned"));
    const clientMatch =
      selectedClients.length === 0 ||
      (ticket.client
        ? selectedClients.includes(ticket.client.name)
        : selectedClients.includes("No Client"));
    return statusMatch && assigneeMatch && clientMatch;
  });

  return {
    selectedStatuses,
    selectedAssignees,
    selectedClients,
    handleStatusToggle,
    handleAssigneeToggle,
    handleClientToggle,
    clearFilters,
    filteredTickets
  };
}
