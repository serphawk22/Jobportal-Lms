import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { Logger } from "@nestjs/common";
import * as jwt from "jsonwebtoken";

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  },
  namespace: "/notifications",
})
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationsGateway.name);
  private userSockets = new Map<string, Set<string>>();

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token ||
        client.handshake.query?.token as string;
      if (!token) {
        client.disconnect();
        return;
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret") as any;
      const userId = decoded.id || decoded.sub;
      if (!userId) {
        client.disconnect();
        return;
      }

      client.data.userId = userId;
      client.join(`user:${userId}`);

      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(client.id);

      this.logger.log(`WS connected: user ${userId} (${client.id})`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId && this.userSockets.has(userId)) {
      this.userSockets.get(userId)!.delete(client.id);
      if (this.userSockets.get(userId)!.size === 0) {
        this.userSockets.delete(userId);
      }
    }
    this.logger.log(`WS disconnected: ${client.id}`);
  }

  sendToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  @SubscribeMessage("subscribe:course")
  handleCourseSubscription(client: Socket, courseId: string) {
    client.join(`course:${courseId}`);
  }

  @SubscribeMessage("unsubscribe:course")
  handleCourseUnsubscription(client: Socket, courseId: string) {
    client.leave(`course:${courseId}`);
  }

  sendToCourse(courseId: string, event: string, data: any) {
    this.server.to(`course:${courseId}`).emit(event, data);
  }

  getConnectedUsers(): number {
    return this.userSockets.size;
  }
}
