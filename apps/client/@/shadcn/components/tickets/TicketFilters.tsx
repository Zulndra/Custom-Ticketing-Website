import { cn } from "@/shadcn/lib/utils";
import { Button } from "@/shadcn/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/shadcn/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/shadcn/ui/popover";
import { CheckIcon, Filter } from "lucide-react";
import { useState, useMemo } from "react";
import FilterBadge from "./FilterBadge";

interface TicketFiltersProps {
  selectedStatuses: string[];
  selectedAssignees: string[];
  selectedClients?: string[];
  users: any[];
  tickets?: any[];
  onStatusToggle: (status: string) => void;
  onAssigneeToggle: (assignee: string) => void;
  onClientToggle?: (client: string) => void;
  onClearFilters: () => void;
}

type FilterType = "status" | "assignee" | "client" | null;

export default function TicketFilters({
  selectedStatuses,
  selectedAssignees,
  selectedClients = [],
  users,
  tickets = [],
  onStatusToggle,
  onAssigneeToggle,
  onClientToggle,
  onClearFilters,
}: TicketFiltersProps) {
  const [activeFilter, setActiveFilter] = useState<FilterType>(null);
  const [filterSearch, setFilterSearch] = useState("");

  const statuses = ["open", "closed"];

  const assignees = useMemo(() => {
    const baseAssignees = ["Unassigned"];
    if (!users || !Array.isArray(users)) return baseAssignees;
    return [...baseAssignees, ...users.map(u => u?.name || "Unknown")];
  }, [users]);

  const clients = useMemo(() => {
    const baseClients = ["No Client"];
    if (!tickets || !Array.isArray(tickets)) return baseClients;
    const clientNames = tickets
      .filter((t: any) => t.client?.name)
      .map((t: any) => t.client.name);
    return [...baseClients, ...Array.from(new Set(clientNames))];
  }, [tickets]);

  const filteredStatuses = statuses.filter((s) =>
    s.toLowerCase().includes(filterSearch.toLowerCase())
  );
  const filteredAssignees = assignees.filter((a) =>
    a.toLowerCase().includes(filterSearch.toLowerCase())
  );
  const filteredClients = clients.filter((c) =>
    c.toLowerCase().includes(filterSearch.toLowerCase())
  );

  return (
    <div className="flex flex-row items-center gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="h-6 bg-transparent">
            <Filter className="mr-2 h-4 w-4" />
            <span className="hidden sm:block">Filters</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-0" align="start">
          {!activeFilter ? (
            <Command>
              <CommandInput placeholder="Search filters..." value={filterSearch} onValueChange={setFilterSearch} />
              <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                <CommandGroup>
                  <CommandItem onSelect={() => setActiveFilter("status")}>Status</CommandItem>
                  <CommandItem onSelect={() => setActiveFilter("assignee")}>Assignee</CommandItem>
                  <CommandItem onSelect={() => setActiveFilter("client")}>Client</CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
          ) : (
            <Command>
              <CommandInput placeholder={`Search ${activeFilter}...`} value={filterSearch} onValueChange={setFilterSearch} />
              <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                <CommandGroup>
                  {activeFilter === "status" && filteredStatuses.map((status) => (
                    <CommandItem key={status} onSelect={() => { onStatusToggle(status); setActiveFilter(null); setFilterSearch(""); }}>
                      <div className={cn("mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary", selectedStatuses.includes(status) ? "bg-primary text-primary-foreground" : "opacity-50 [&_svg]:invisible")}>
                        <CheckIcon className="h-4 w-4" />
                      </div>
                      <span className="capitalize">{status}</span>
                    </CommandItem>
                  ))}
                  {activeFilter === "assignee" && filteredAssignees.map((assignee) => (
                    <CommandItem key={assignee} onSelect={() => { onAssigneeToggle(assignee); setActiveFilter(null); setFilterSearch(""); }}>
                      <div className={cn("mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary", selectedAssignees.includes(assignee) ? "bg-primary text-primary-foreground" : "opacity-50 [&_svg]:invisible")}>
                        <CheckIcon className="h-4 w-4" />
                      </div>
                      {assignee}
                    </CommandItem>
                  ))}
                  {activeFilter === "client" && filteredClients.map((client) => (
                    <CommandItem key={client} onSelect={() => { onClientToggle?.(client); setActiveFilter(null); setFilterSearch(""); }}>
                      <div className={cn("mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary", selectedClients.includes(client) ? "bg-primary text-primary-foreground" : "opacity-50 [&_svg]:invisible")}>
                        <CheckIcon className="h-4 w-4" />
                      </div>
                      {client}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          )}
        </PopoverContent>
      </Popover>

      <div className="flex flex-wrap gap-2">
        {selectedStatuses.map((status) => (
          <FilterBadge key={`status-${status}`} text={`Status: ${status}`} onRemove={() => onStatusToggle(status)} />
        ))}
        {selectedAssignees.map((assignee) => (
          <FilterBadge key={`assignee-${assignee}`} text={`Assignee: ${assignee}`} onRemove={() => onAssigneeToggle(assignee)} />
        ))}
        {selectedClients.map((client) => (
          <FilterBadge key={`client-${client}`} text={`Client: ${client}`} onRemove={() => onClientToggle?.(client)} />
        ))}
        {(selectedStatuses.length > 0 || selectedAssignees.length > 0 || selectedClients.length > 0) && (
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={onClearFilters}>
            Clear all
          </Button>
        )}
      </div>
    </div>
  );
}
