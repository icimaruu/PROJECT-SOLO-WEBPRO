import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

/**
 * Guard autentikasi untuk memproteksi endpoint AI (/ai/*).
 * Memastikan hanya pengguna terautentikasi dengan Bearer token valid
 * yang dapat memanggil layanan AI backend.
 */
@Injectable()
export class AiAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers?.['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Akses ditolak. Header Authorization (Bearer token) wajib disertakan.',
      );
    }

    const token = authHeader.slice('Bearer '.length).trim();
    const expectedToken =
      process.env.AI_AUTH_TOKEN || 'taskflow-student-session-token';

    if (!token || token !== expectedToken) {
      throw new UnauthorizedException(
        'Token autentikasi tidak valid. Silakan login kembali di TaskFlow.',
      );
    }

    return true;
  }
}
