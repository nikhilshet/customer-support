import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
} from 'typeorm';
import { ChatMaster } from './chat_master.entity';

@Entity({ name: 'conversation' })
export class Conversation {
  @PrimaryGeneratedColumn()
  conversation_id!: number;

  @Column()
  message!: string;

  @Column()
  created_at!: Date;

  @Column()
  role!: string;

  @ManyToOne(() => ChatMaster, (chatMaster) => chatMaster.conversations, {
    nullable: true,
  })
  @JoinColumn({ name: 'chat_id', referencedColumnName: 'chat_id' })
  chat_master!: ChatMaster;

  @RelationId((conversation: Conversation) => conversation.chat_master)
  chat_id!: number;
}