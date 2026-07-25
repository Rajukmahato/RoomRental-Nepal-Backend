import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Conversation } from './schemas/conversation.schema';
import { Message } from './schemas/message.schema';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class ConversationsService {
  constructor(
    @InjectModel(Conversation.name) private readonly conversationModel: Model<Conversation>,
    @InjectModel(Message.name) private readonly messageModel: Model<Message>,
    private readonly usersService: UsersService,
  ) {}

  findAllForUser(userId: string) {
    return this.conversationModel
      .find({ $or: [{ renterId: userId }, { landlordId: userId }] })
      .sort({ lastMessageAt: -1 })
      .populate('roomId', 'title photos price area')
      .populate('renterId', 'fullName avatarUrl')
      .populate('landlordId', 'fullName avatarUrl');
  }

  async findOrCreate(renterId: string, dto: CreateConversationDto) {
    return this.conversationModel.findOneAndUpdate(
      { renterId, landlordId: dto.landlordId, roomId: dto.roomId },
      { renterId, landlordId: dto.landlordId, roomId: dto.roomId },
      { upsert: true, new: true },
    );
  }

  async getMessages(userId: string, conversationId: string, before?: string, limit = 30) {
    const conversation = await this.assertParticipant(conversationId, userId);
    const filter: Record<string, unknown> = { conversationId: conversation._id };
    if (before) filter.createdAt = { $lt: new Date(before) };
    return this.messageModel.find(filter).sort({ createdAt: -1 }).limit(limit);
  }

  async sendMessage(userId: string, conversationId: string, text: string) {
    const conversation = await this.assertParticipant(conversationId, userId);
    const message = await this.messageModel.create({ conversationId: conversation._id, senderId: userId, text });

    const isRenter = conversation.renterId.toString() === userId;
    conversation.lastMessage = text;
    conversation.lastMessageAt = message.createdAt;
    if (isRenter) {
      conversation.unreadCount.landlord += 1;
    } else {
      conversation.unreadCount.renter += 1;
      await this.recordLandlordResponseTime(conversation);
    }
    await conversation.save();

    return message;
  }

  async markRead(userId: string, conversationId: string) {
    const conversation = await this.assertParticipant(conversationId, userId);
    const isRenter = conversation.renterId.toString() === userId;
    if (isRenter) conversation.unreadCount.renter = 0;
    else conversation.unreadCount.landlord = 0;
    await conversation.save();

    await this.messageModel.updateMany(
      { conversationId: conversation._id, senderId: { $ne: userId } },
      { read: true },
    );
  }

  async countUnreadForUser(userId: string) {
    const conversations = await this.conversationModel.find({
      $or: [{ renterId: userId }, { landlordId: userId }],
    });
    return conversations.reduce((sum, c) => {
      const isRenter = c.renterId.toString() === userId;
      return sum + (isRenter ? c.unreadCount.renter : c.unreadCount.landlord);
    }, 0);
  }

  private async assertParticipant(conversationId: string, userId: string) {
    const conversation = await this.conversationModel.findById(conversationId);
    if (!conversation) throw new NotFoundException('Conversation not found');
    if (conversation.renterId.toString() !== userId && conversation.landlordId.toString() !== userId) {
      throw new ForbiddenException('You are not part of this conversation');
    }
    return conversation;
  }

  private async recordLandlordResponseTime(conversation: Conversation) {
    const lastRenterMessage = await this.messageModel
      .findOne({ conversationId: conversation._id, senderId: conversation.renterId })
      .sort({ createdAt: -1 });
    if (!lastRenterMessage) return;

    const minutes = Math.max(1, Math.round((Date.now() - lastRenterMessage.createdAt.getTime()) / 60000));
    const responseTime = minutes < 60 ? `~${minutes} min` : `~${Math.round(minutes / 60)} hour${minutes >= 120 ? 's' : ''}`;
    await this.usersService.updateResponseMetrics(conversation.landlordId, responseTime, minutes <= 1440);
  }
}
