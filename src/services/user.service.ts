import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "../entities/user.entity";
import { Note } from "../entities/notes.entity";
import * as bcrypt from 'bcrypt';
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class UserService {
    constructor(
        private readonly jwtService: JwtService,
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @InjectRepository(Note)
        private noteRepository: Repository<Note>,

    ) { }


    async registerUser(name: string, email: string, password: string): Promise<User> {
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        const newUser = this.userRepository.create({ name, email, password: hashedPassword });
        return this.userRepository.save(newUser);
    }

    async loginUser(email: string, password: string): Promise<{ access_token: string, user: User } | null> {
        const user = await this.userRepository.findOne({ where: { email, isActive: true } });
        if (user && await bcrypt.compare(password, user.password)) {
            const payload = { sub: user.id, email: user.email };
            return {
                access_token: this.jwtService.sign(payload),
                user: user
            };
        }
        return null;
    }

    async deactivateUser(userId: number): Promise<void> {
        await this.userRepository.update(userId, { isActive: false });
        await this.noteRepository.update({ user: { id: userId } }, { isActive: false });
    }

    getUserNotes(userId: number): Promise<Note[]> {
        return this.noteRepository.find({ where: { user: { id: userId }, isActive: true } });
    }

    async addNoteToUser(userId: number, title: string, content: string): Promise<Note> {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) throw new Error('User not found');
        const note = this.noteRepository.create({ title, content, user });
        return this.noteRepository.save(note);
    }

    deactivateNote(noteId: number): Promise<void> {
        return this.noteRepository.update(noteId, { isActive: false }).then(() => { });
    }

    getUsers(): Promise<User[]> {
        return this.userRepository.find({ where: { isActive: true } });
    }
}