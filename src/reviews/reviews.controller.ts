import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { User } from '../users/schemas/user.schema';

@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('reviews')
  create(@CurrentUser() user: User, @Body() dto: CreateReviewDto) {
    return this.reviewsService.create(user._id.toString(), dto);
  }

  @Get('rooms/:id/reviews')
  forRoom(@Param('id') id: string) {
    return this.reviewsService.findForTarget('room', id);
  }

  @Get('landlords/:id/reviews')
  forLandlord(@Param('id') id: string) {
    return this.reviewsService.findForTarget('landlord', id);
  }
}
