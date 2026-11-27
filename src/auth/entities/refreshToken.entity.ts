import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import {
  REFRESH_TOKEN_STATUS,
  type RefreshTokenStatus,
} from '../refresh-token-status';

@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index({ unique: true })
  @Column()
  jti!: string;

  @Column({ name: 'hashed_refresh_token' })
  hashedRefreshToken!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({
    type: 'varchar',
    length: 20,
    default: REFRESH_TOKEN_STATUS.ACTIVE,
  })
  status!: RefreshTokenStatus;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id', referencedColumnName: 'id' })
  user!: User;
}