import { UseGuards } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ConfigService } from '@nestjs/config';
import { WsJwtGuard } from '../common/guards/ws-jwt.guard';
import { ConversationsService } from './conversations.service';

@WebSocketGateway({ namespace: '/chat', cors: { origin: true, credentials: true } })
export class ConversationsGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly conversationsService: ConversationsService,
    private readonly configService: ConfigService,
  ) {}

  handleConnection(client: Socket) {
    const token = client.handshake.auth?.token as string | undefined;
    if (!token) {
      client.disconnect();
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('conversation:join')
  joinConversation(@ConnectedSocket() client: Socket, @MessageBody() conversationId: string) {
    client.join(`conversation:${conversationId}`);
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('message:send')
  async handleMessageSend(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { conversationId: string; text: string },
  ) {
    const userId = client.data.userId as string;
    const message = await this.conversationsService.sendMessage(userId, body.conversationId, body.text);
    this.broadcastMessage(body.conversationId, message);
    return message;
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('typing:start')
  handleTypingStart(@ConnectedSocket() client: Socket, @MessageBody() conversationId: string) {
    client.to(`conversation:${conversationId}`).emit('typing:start', { userId: client.data.userId });
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('typing:stop')
  handleTypingStop(@ConnectedSocket() client: Socket, @MessageBody() conversationId: string) {
    client.to(`conversation:${conversationId}`).emit('typing:stop', { userId: client.data.userId });
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('message:read')
  async handleMessageRead(@ConnectedSocket() client: Socket, @MessageBody() conversationId: string) {
    const userId = client.data.userId as string;
    await this.conversationsService.markRead(userId, conversationId);
    this.server.to(`conversation:${conversationId}`).emit('message:read:ack', { conversationId, userId });
  }

  broadcastMessage(conversationId: string, message: unknown) {
    this.server.to(`conversation:${conversationId}`).emit('message:new', message);
  }
}
