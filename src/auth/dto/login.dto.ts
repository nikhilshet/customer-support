import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class LoginDto{
    @IsOptional()
    @IsString()
    @MinLength(3)
    @MaxLength(20)
    username!:string;

    @IsOptional()
    @IsEmail()
    email!:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(3)
    @MaxLength(20)
    password!:string;

}