import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Conversation } from './conversation.entity';
import { User } from '../../users/entities/user.entity';

@Entity()
export class ChatMaster {
  @PrimaryGeneratedColumn()
  chat_id!: number;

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

  @ManyToOne(() => User , (user) => user.chat)
  @JoinColumn({ name: 'user_id' , referencedColumnName: 'id' })
  user!: User
}