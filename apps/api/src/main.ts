import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { createHash } from "node:crypto";
import { json } from "express";
import { AppModule } from "./modules/app.module";
import { pool } from "./db/pool";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix("api/v1");
  app.enableCors({ origin: process.env.WEB_ORIGIN ?? "http://localhost:3000", credentials: true });
  app.use(json());
  app.use(async(request,response,next)=>{
    if(request.method==="POST"&&request.path==="/api/v1/auth/login"){
      const email=String(request.body?.email??"").trim().toLowerCase();
      const key=createHash("sha256").update(`${request.ip}:${email}`).digest("hex");
      try {
        const blocked=await pool.query("SELECT 1 FROM auth_rate_limits WHERE bucket_hash=$1 AND locked_until>now()",[key]);
        if(blocked.rowCount)return response.status(429).json({message:"Login temporarily limited. Try again later."});
        response.on("finish",()=>{
          if(response.statusCode<400) void pool.query("DELETE FROM auth_rate_limits WHERE bucket_hash=$1",[key]);
          else void pool.query(`INSERT INTO auth_rate_limits(bucket_hash,attempts,window_started_at,locked_until,updated_at) VALUES($1,1,now(),NULL,now()) ON CONFLICT(bucket_hash) DO UPDATE SET attempts=CASE WHEN auth_rate_limits.window_started_at<now()-interval '15 minutes' THEN 1 ELSE auth_rate_limits.attempts+1 END,window_started_at=CASE WHEN auth_rate_limits.window_started_at<now()-interval '15 minutes' THEN now() ELSE auth_rate_limits.window_started_at END,locked_until=CASE WHEN (CASE WHEN auth_rate_limits.window_started_at<now()-interval '15 minutes' THEN 1 ELSE auth_rate_limits.attempts+1 END)>=5 THEN now()+interval '15 minutes' ELSE NULL END,updated_at=now()`,[key]);
        });
      }catch{return response.status(503).json({message:"Authentication protection unavailable."});}
    }
    return next();
  });
  app.use((request, response, next) => {
    const origin = request.headers.origin;
    if (origin && !["GET", "HEAD", "OPTIONS"].includes(request.method) && origin !== (process.env.WEB_ORIGIN ?? "http://localhost:3000")) {
      return response.status(403).json({ message: "Origin is not allowed." });
    }
    return next();
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
  const port = Number(process.env.API_PORT ?? 4000);
  await app.listen(port, "0.0.0.0");
  console.log(`Riwaq API listening on ${port}`);
}
void bootstrap();
