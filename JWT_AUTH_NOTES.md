
# JWT Authentication and Note Association in NestJS (Step-by-Step)

## 1. Install Dependencies
```
npm install @nestjs/jwt @nestjs/passport passport passport-jwt jsonwebtoken
npm install -D @types/passport-jwt
```

## 2. Configure JwtModule in AppModule
- Import `JwtModule` from `@nestjs/jwt`.
- Add to `imports` in `AppModule`:
```typescript
JwtModule.register({
  secret: 'your_jwt_secret',
  signOptions: { expiresIn: '1h' },
}),
```

## 3. Inject JwtService in UserService
- Import `JwtService` from `@nestjs/jwt`.
- Inject it in the constructor of `UserService`.
- Use it to sign a token in the `loginUser` method:
```typescript
const payload = { sub: user.id, email: user.email };
return { access_token: this.jwtService.sign(payload) };
```

## 4. Create JWT Strategy
- Create `src/auth/jwt.strategy.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'your_jwt_secret',
    });
  }
  async validate(payload: any) {
    return { userId: payload.sub, email: payload.email };
  }
}
```
- Register `JwtStrategy` as a provider in `AppModule`.

## 5. Protect Routes
- Use `@UseGuards(AuthGuard('jwt'))` on controller methods you want to protect.
```typescript
@UseGuards(AuthGuard('jwt'))
@Post('notes')
createNote(@Request() req, @Body() body) {
  return this.userService.addNoteToUser(req.user.userId, body.title, body.content);
}
```

## 6. Get Current Logged-in User
- Use `@Request()` or `@Req()` in your controller:
```typescript
@UseGuards(AuthGuard('jwt'))
@Get('profile')
getProfile(@Request() req) {
  return req.user;
}
```

## 7. Associate Notes with User
- In `UserService`, update note creation:
```typescript
async addNoteToUser(userId: number, title: string, content: string): Promise<Note> {
  const user = await this.userRepository.findOne({ where: { id: userId } });
  if (!user) throw new Error('User not found');
  const note = this.noteRepository.create({ title, content, user });
  return this.noteRepository.save(note);
}
```
- Always pass the userId from the JWT payload or request context.

---

**You now have JWT authentication, protected routes, and notes properly associated with users in your NestJS app!**
