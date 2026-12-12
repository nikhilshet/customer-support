import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { ChatMaster } from "../../chat/entities/chat_master.entity";
import { Order } from "../../orders/entities/order.entity";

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

    @OneToMany(() => Order, (order) => order.user)
    orders!: Order[];
}