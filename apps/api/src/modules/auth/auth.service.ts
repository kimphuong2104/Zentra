import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { RedisService } from "../../redis/redis.service";
import { LoginDto, RefreshDto, RegisterDto } from "./dto";

const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;

type RefreshPayload = {
  sub: string;
  email: string;
  role: Role;
  type: "refresh";
  jti: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly redis: RedisService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (existing) throw new ConflictException("Email đã được đăng ký");
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        passwordHash: await bcrypt.hash(dto.password, 10),
        fullName: dto.fullName,
        phone: dto.phone,
        role: Role.CUSTOMER,
      },
    });
    return this.issueTokens(user.id, user.email, user.role);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException("Email hoặc mật khẩu không đúng");
    }
    return this.issueTokens(user.id, user.email, user.role);
  }

  async refresh(dto: RefreshDto) {
    let payload: RefreshPayload;
    try {
      payload = this.jwt.verify<RefreshPayload>(dto.refreshToken);
    } catch {
      throw new UnauthorizedException("Refresh token không hợp lệ");
    }
    if (payload.type !== "refresh") throw new UnauthorizedException("Refresh token không hợp lệ");
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user?.refreshTokenHash) throw new UnauthorizedException("Phiên đăng nhập đã kết thúc");
    const currentJti = await this.redis.client.get(this.refreshKey(user.id));
    if (currentJti !== payload.jti) throw new UnauthorizedException("Refresh token đã bị thu hồi");
    const matches = await bcrypt.compare(dto.refreshToken, user.refreshTokenHash);
    if (!matches) throw new UnauthorizedException("Refresh token không khớp");
    return this.issueTokens(user.id, user.email, user.role);
  }

  async logout(userId: string) {
    await this.prisma.user.update({ where: { id: userId }, data: { refreshTokenHash: null } });
    await this.redis.client.del(this.refreshKey(userId));
    return { success: true };
  }

  private async issueTokens(userId: string, email: string, role: Role) {
    const accessToken = await this.jwt.signAsync({ sub: userId, email, role });
    const jti = randomUUID();
    const refreshToken = await this.jwt.signAsync(
      { sub: userId, email, role, type: "refresh", jti },
      { expiresIn: REFRESH_TTL_SECONDS },
    );
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash: await bcrypt.hash(refreshToken, 10) },
    });
    await this.redis.client.set(this.refreshKey(userId), jti, "EX", REFRESH_TTL_SECONDS);
    return { accessToken, refreshToken, tokenType: "Bearer" as const, expiresIn: process.env.JWT_EXPIRES_IN ?? "15m" };
  }

  private refreshKey(userId: string) {
    return `auth:refresh:${userId}`;
  }
}
