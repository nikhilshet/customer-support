
import { TicketStatus } from "../enums/ticket-status.enum";

export interface CreateTicketEntity {
    title: string;
    description: string;
    priority: number;
    ticketNumber: string;
    status?: TicketStatus;
    resolvedByAi?: boolean;
    agentId?: number | null;
    resolution?: string | null;
    resolvedAt?: Date | null;

    user: {
        id: number;
    };

    orderItem?: {
        id: number;
    } | null;
}
