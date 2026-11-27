import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { ChatMaster } from "../../chat/entities/chat_master.entity";

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ unique: true })
    username!: string;

    @Column() 
    password!: string;

    @Column({ unique: true })
    email!: string;

    @Column()
    role!: string;

    @OneToMany(() => ChatMaster , (chatMaster) => chatMaster.user)
    chat!: ChatMaster[];
}