import "reflect-metadata";
import { randomUUID } from "node:crypto";
import {
  ArgumentsHost,
  Catch,
  Controller,
  Get,
  HttpException,
  Inject,
  Logger,
  Module,
  ServiceUnavailableException,
  ValidationPipe,
  ConsoleLogger,
} from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import {
  SwaggerModule,
  DocumentBuilder,
  ApiOkResponse,
  ApiServiceUnavailableResponse,
} from "@nestjs/swagger";
import type { Request, Response, NextFunction } from "express";
import helmet from "helmet";
import { Database } from "./database";
import { environment } from "../../../packages/validation";
import type { Health } from "../../../packages/contracts";

@Controller("health")
class HealthController {
  constructor(@Inject(Database) private db: Database) {}
  @Get("live")
  @ApiOkResponse({ schema: { example: { status: "ok" } } })
  live(): Health {
    return { status: "ok" };
  }
  @Get("ready")
  @ApiOkResponse({ schema: { example: { status: "ok" } } })
  @ApiServiceUnavailableResponse({
    description: "Database unavailable or migration missing",
  })
  async ready(): Promise<Health> {
    try {
      await this.db.foundation.findFirst({ select: { id: true } });
    } catch {
      throw new ServiceUnavailableException();
    }
    return this.live();
  }
}
@Module({})
class HealthModule {}
@Module({})
class AppModule {}
@Catch()
class Errors {
  catch(error: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const status = error instanceof HttpException ? error.getStatus() : 500;
    res
      .status(status)
      .json({
        status: status === 503 ? "unavailable" : "error",
        statusCode: status,
        requestId: res.getHeader("x-request-id"),
      });
  }
}
export async function createApp(env: NodeJS.ProcessEnv) {
  const config = environment.parse(env);
  const app = await NestFactory.create(
    {
      module: AppModule,
      imports: [
        {
          module: HealthModule,
          controllers: [HealthController],
          providers: [
            {
              provide: Database,
              useFactory: () => new Database(config.DATABASE_URL),
            },
          ],
        },
      ],
    },
    { logger: new ConsoleLogger({ json: true }) },
  );
  app.use((req: Request, res: Response, next: NextFunction) => {
    const requestId = randomUUID();
    res.setHeader("x-request-id", requestId);
    res.on("finish", () =>
      Logger.log({ requestId, method: req.method, status: res.statusCode }),
    );
    next();
  });
  app.use(helmet());
  app.enableCors({
    origin: [config.WEB_ORIGIN],
    exposedHeaders: ["x-request-id"],
  });
  app.setGlobalPrefix("api/v1");
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new Errors());
  app.enableShutdownHooks();
  SwaggerModule.setup(
    "api/docs",
    app,
    SwaggerModule.createDocument(
      app,
      new DocumentBuilder().setTitle("Burhan Academy").setVersion("1").build(),
    ),
  );
  return app;
}
