import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
} from 'typeorm';
import { ChatMaster } from './chat_master.entity';

@Entity({ name: 'conversation' })
export class Conversation {
  @PrimaryGeneratedColumn({ name: 'conversation_id' })
  conversationId!: number;

  @Column({ name: 'message' })
  message!: string;

  // @Column({ name: 'ai_message', nullable:true})
  // aiMessage!: string;

  @Column({ name: 'tools_invoked', nullable: true })
  toolsInvoked?: string;

  @Column({ name: 'message_linked_to', type: 'integer', nullable: true })
  messageLinkedTo?: number | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({ name: 'chat_summary', nullable: true })
  chatSummary?: string;

  @Column()
  role!: string;

  @ManyToOne(() => ChatMaster, (chatMaster) => chatMaster.conversations, {
    nullable: true,
  })
  @JoinColumn({ name: 'chat_id', referencedColumnName: 'chat_id' })
  chat_master!: ChatMaster;

  @RelationId((conversation: Conversation) => conversation.chat_master)
  chatId!: number;
}