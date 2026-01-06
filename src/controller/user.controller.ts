import { Controller, Get, Post, Body, Param , Req} from "@nestjs/common";
import { RegisterUserDto } from "src/dtos/register.user.dto";

import { UserService } from "../services/user.service";
import { User } from "../entities/user.entity";
import { Note } from "../entities/notes.entity";
import { UseGuards } from "@nestjs/common";
import { AuthGuard } from '@nestjs/passport';

@Controller('users')
export class UserController {
    constructor(private readonly userService: UserService) {}
    @Post('register')
    registerUser(@Body() registerUserDto: RegisterUserDto): Promise<User> {
        console.log("Registering user:", registerUserDto.name, registerUserDto.email);
        return this.userService.registerUser(registerUserDto.name, registerUserDto.email, registerUserDto.password);
    }

    @Post('login')
    loginUser(@Body() body: { email: string; password: string }): Promise<{ access_token: string } | null> {
        const { email, password } = body;
        console.log("Logging in user:", email);
        return this.userService.loginUser(email, password);
    }


    @UseGuards(AuthGuard('jwt'))
    @Post('notes/create')
    addNoteToUser(@Req() req, @Body() body: { title: string; content: string }): Promise<Note> {
        // get logged in user 
        const userId = req.user.sub;
        const { title, content } = body;
        return this.userService.addNoteToUser(userId, title, content);
    }
}