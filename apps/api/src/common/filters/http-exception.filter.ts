import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { Response } from "express";

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const request = host.switchToHttp().getRequest<{ url?: string }>();
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = "Lỗi máy chủ";
    let error = "Internal Server Error";

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === "string") {
        message = body;
      } else if (typeof body === "object" && body) {
        const record = body as { message?: string | string[]; error?: string };
        message = record.message ?? message;
        error = record.error ?? exception.name;
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === "P2002") {
        status = HttpStatus.CONFLICT;
        error = "Conflict";
        message = "Dữ liệu bị trùng";
      } else if (exception.code === "P2025") {
        status = HttpStatus.NOT_FOUND;
        error = "Not Found";
        message = "Không tìm thấy dữ liệu";
      }
    }

    response.status(status).json({
      statusCode: status,
      error,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
