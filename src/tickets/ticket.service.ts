import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../orders/order.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { Ticket } from './ticket.entity';

@Injectable()
export class TicketService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {}

  getTickets(customerId?: number): Promise<Ticket[]> {
    return this.ticketRepository.find({
      where: customerId ? { customerId } : {},
      order: { id: 'ASC' },
    });
  }

  async getTicketById(id: number): Promise<Ticket> {
    const ticket = await this.ticketRepository.findOne({ where: { id } });
    if (!ticket) {
      throw new NotFoundException(`Ticket ${id} not found`);
    }
    return ticket;
  }

  async createTicket(dto: CreateTicketDto): Promise<Ticket> {
    if (dto.orderId != null) {
      const order = await this.orderRepository.findOne({
        where: { id: dto.orderId },
      });
      if (!order) {
        throw new NotFoundException(`Order ${dto.orderId} not found`);
      }
      if (order.customerId !== dto.customerId) {
        throw new BadRequestException(
          'orderId does not belong to the given customerId',
        );
      }
    }

    const ticket = this.ticketRepository.create({
      customerId: dto.customerId,
      orderId: dto.orderId ?? null,
      subject: dto.subject,
      description: dto.description,
      status: 'open',
      priority: dto.priority ?? 'medium',
    });

    return this.ticketRepository.save(ticket);
  }

  async updateTicket(id: number, dto: UpdateTicketDto): Promise<Ticket> {
    const ticket = await this.getTicketById(id);

    if (dto.status != null) {
      ticket.status = dto.status;
    }
    if (dto.priority != null) {
      ticket.priority = dto.priority;
    }

    return this.ticketRepository.save(ticket);
  }
}