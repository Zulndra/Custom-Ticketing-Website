import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { getCookie } from "cookies-next";
import moment from "moment";
import TicketFilters from "@/shadcn/components/tickets/TicketFilters";

export default function ClosedIssues() {
  const router = useRouter();
  const token = getCookie("session");

  const [data, setData] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);

  // MOCK DATA SEMENTARA
  const mockTickets = [
    {
      id: '1',
      title: 'Sample Closed Issue 1',
      priority: 'high',
      isComplete: true,
      assignedTo: { name: 'Guest User' },
      createdAt: new Date().toISOString(),
    },
    {
      id: '2',
      title: 'Sample Closed Issue 2',
      priority: 'normal',
      isComplete: true,
      assignedTo: null,
      createdAt: new Date().toISOString(),
    },
    {
      id: '3',
      title: 'Sample Closed Issue 3',
      priority: 'low',
      isComplete: true,
      assignedTo: { name: 'John Doe' },
      createdAt: new Date().toISOString(),
    }
  ];

  const mockUsers = [
    { id: '1', name: 'Guest User' },
    { id: '2', name: 'John Doe' },
    { id: '3', name: 'Jane Smith' }
  ];

  async function fetchTickets() {
    try {
      const response = await fetch(`/api/v1/tickets/closed`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log("API Response:", result); // DEBUG
        setData(result);
      } else {
        console.log("API failed, using mock data");
        setData({ tickets: mockTickets }); // GUNAKAN MOCK DATA
      }
    } catch (error) {
      console.error("Error fetching tickets:", error);
      setData({ tickets: mockTickets }); // GUNAKAN MOCK DATA
    }
  }

  async function fetchUsers() {
    try {
      const response = await fetch(`/api/v1/users/all`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log("Users Response:", result); // DEBUG
        setUsers(result.users || mockUsers);
      } else {
        console.log("Users API failed, using mock data");
        setUsers(mockUsers); // GUNAKAN MOCK DATA
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      setUsers(mockUsers); // GUNAKAN MOCK DATA
    }
  }

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      await Promise.all([fetchTickets(), fetchUsers()]);
      setLoading(false);
    }
    
    loadData();
  }, []);

  const handlePriorityToggle = (priority: string) => {
    setSelectedPriorities((prev) =>
      prev.includes(priority)
        ? prev.filter((p) => p !== priority)
        : [...prev, priority]
    );
  };

  const handleStatusToggle = (status: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(status)
        ? prev.filter((s) => s !== status)
        : [...prev, status]
    );
  };

  const handleAssigneeToggle = (assignee: string) => {
    setSelectedAssignees((prev) =>
      prev.includes(assignee)
        ? prev.filter((a) => a !== assignee)
        : [...prev, assignee]
    );
  };

  const handleClearFilters = () => {
    setSelectedPriorities([]);
    setSelectedStatuses([]);
    setSelectedAssignees([]);
  };

  const filteredTickets = data?.tickets && Array.isArray(data.tickets)
    ? data.tickets.filter((ticket: any) => {
        const priorityMatch =
          selectedPriorities.length === 0 ||
          selectedPriorities.includes(ticket.priority?.toLowerCase());

        const statusMatch =
          selectedStatuses.length === 0 ||
          selectedStatuses.includes(ticket.isComplete ? "closed" : "open");

        const assigneeMatch =
          selectedAssignees.length === 0 ||
          (ticket.assignedTo
            ? selectedAssignees.includes(ticket.assignedTo.name)
            : selectedAssignees.includes("Unassigned"));

        return priorityMatch && statusMatch && assigneeMatch;
      })
    : [];

  console.log("Filtered Tickets:", filteredTickets); // DEBUG

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg">Loading tickets...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col p-4 sm:p-8 w-full bg-background min-h-screen">
      <div className="w-full max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Closed Issues</h1>
          <TicketFilters
            selectedPriorities={selectedPriorities}
            selectedStatuses={selectedStatuses}
            selectedAssignees={selectedAssignees}
            users={users}
            onPriorityToggle={handlePriorityToggle}
            onStatusToggle={handleStatusToggle}
            onAssigneeToggle={handleAssigneeToggle}
            onClearFilters={handleClearFilters}
          />
        </div>

        {filteredTickets.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-lg border">
            <p className="text-muted-foreground text-lg">No closed tickets found</p>
            <p className="text-sm text-muted-foreground mt-2">Try adjusting your filters or check back later</p>
          </div>
        ) : (
          <div className="bg-card shadow rounded-lg overflow-hidden border">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-foreground">
                      Title
                    </th>
                    <th className="hidden px-3 py-3.5 text-left text-sm font-semibold text-foreground lg:table-cell">
                      Priority
                    </th>
                    <th className="hidden px-3 py-3.5 text-left text-sm font-semibold text-foreground sm:table-cell">
                      Status
                    </th>
                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">
                      Created
                    </th>
                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">
                      Assigned To
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                  {filteredTickets.map((ticket: any) => (
                    <tr
                      key={ticket.id}
                      className="hover:bg-muted/50 cursor-pointer transition-colors"
                      onClick={() => router.push(`/issue/${ticket.id}`)}
                    >
                      <td className="py-4 pl-4 pr-3 text-sm font-medium text-foreground truncate max-w-[300px]">
                        {ticket.title}
                      </td>
                      <td className="hidden px-3 py-4 text-sm lg:table-cell">
                        {ticket.priority === "low" && (
                          <span className="inline-flex rounded-md bg-blue-50 dark:bg-blue-950 px-2 py-1 text-xs font-medium text-blue-700 dark:text-blue-300 ring-1 ring-inset ring-blue-600/20">
                            Low
                          </span>
                        )}
                        {ticket.priority === "normal" && (
                          <span className="inline-flex rounded-md bg-green-50 dark:bg-green-950 px-2 py-1 text-xs font-medium text-green-700 dark:text-green-300 ring-1 ring-inset ring-green-600/20">
                            Normal
                          </span>
                        )}
                        {ticket.priority === "high" && (
                          <span className="inline-flex rounded-md bg-red-50 dark:bg-red-950 px-2 py-1 text-xs font-medium text-red-700 dark:text-red-300 ring-1 ring-inset ring-red-600/20">
                            High
                          </span>
                        )}
                      </td>
                      <td className="hidden px-3 py-4 text-sm sm:table-cell">
                        <span className="inline-flex items-center gap-x-1.5 rounded-md bg-red-100 dark:bg-red-950 px-2 py-1 text-xs font-medium text-red-700 dark:text-red-300">
                          <svg
                            className="h-1.5 w-1.5 fill-red-500"
                            viewBox="0 0 6 6"
                            aria-hidden="true"
                          >
                            <circle cx={3} cy={3} r={3} />
                          </svg>
                          Closed
                        </span>
                      </td>
                      <td className="px-3 py-4 text-sm text-muted-foreground whitespace-nowrap">
                        {moment(ticket.createdAt).format("DD/MM/YYYY")}
                      </td>
                      <td className="px-3 py-4 text-sm text-muted-foreground truncate max-w-[150px]">
                        {ticket.assignedTo ? ticket.assignedTo.name : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}