import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Conversation } from './conversation.entity';

@Entity()
export class ChatMaster {
  @PrimaryGeneratedColumn()
  chat_id!: number;

  @Column()
  user_id!: string;

  @Column({ nullable: true })
  agent_id!: string;

  @Column()
  chat_status!: string;

  @Column()
  created_at!: Date;

  @Column()
  updated_at!: Date;

  @OneToMany(() => Conversation, (conversation) => conversation.chat_master)
  conversations!: Conversation[];
}