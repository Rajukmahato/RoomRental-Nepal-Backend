import { NestFactory } from '@nestjs/core';
import * as bcrypt from 'bcrypt';
import { AppModule } from '../app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../users/schemas/user.schema';
import { Room } from '../rooms/schemas/room.schema';
import { Conversation } from '../conversations/schemas/conversation.schema';
import { Message } from '../conversations/schemas/message.schema';
import { SavedRoom } from '../saved-rooms/schemas/saved-room.schema';
import { SavedSearch } from '../saved-searches/schemas/saved-search.schema';
import { Review } from '../reviews/schemas/review.schema';
import { Report } from '../reports/schemas/report.schema';
import { SupportMessage } from '../support/schemas/support-message.schema';

// Mirrors Frontend/src/data/mockData.ts so local dev has the same data the UI was designed against.
const landlordSeeds = [
  { key: 1, name: 'Mohan KC', email: 'mohan.kc@example.com', verified: true, responseTime: '~1 hour', responseRate: 92, rating: 4.7, ratingCount: 34, about: "I've been renting rooms in Kathmandu for 5+ years. I believe in transparent pricing and maintaining well-maintained properties. All my listings have real photos and accurate descriptions — no surprises on moving day." },
  { key: 2, name: 'Sunita Sharma', email: 'sunita.sharma@example.com', verified: true, responseTime: '~2 hours', responseRate: 87, rating: 4.5, ratingCount: 22, about: 'Professional landlord with properties in Lalitpur and Koteshwor. I prioritize tenant comfort and am always available for maintenance issues. Quick to respond and flexible on move-in dates.' },
  { key: 3, name: 'Ramesh Thapa', email: 'ramesh.thapa@example.com', verified: true, responseTime: '~3 hours', responseRate: 78, rating: 4.6, ratingCount: 18, about: 'Family-owned properties offering a homely environment. We serve home-cooked meals for students and young professionals. Our tenants feel like family — many have stayed for 2+ years.' },
  { key: 4, name: 'Puja Adhikari', email: 'puja.adhikari@example.com', verified: false, responseTime: '~5 hours', responseRate: 65, rating: 4.2, ratingCount: 8, about: 'New to RoomRent Nepal but experienced in managing quality properties in Kirtipur and Sanepa. Currently completing the verification process. Happy to provide references from existing tenants.' },
];

const roomSeeds = [
  { key: 1, landlordKey: 1, title: '1BHK flat near Civil Mall', price: 8500, location: 'New Baneshwor, Kathmandu', area: 'New Baneshwor', type: '1BHK', badge: 'New', verified: true, rating: 4.2, ratingCount: 18, amenities: ['WiFi', 'Parking', 'Furnished'], description: 'A well-maintained 1BHK flat located 5 minutes from Civil Mall. Bright and airy with great natural light. Includes a modern kitchen, attached bathroom, and a small balcony with city views. Ideal for a working professional or a young couple.', negotiable: false, sqft: 450 },
  { key: 2, landlordKey: 2, title: 'Spacious 1BHK with balcony near Kupondole', price: 12000, location: 'Kupondole, Lalitpur', area: 'Patan', type: '1BHK', badge: 'Featured', verified: true, rating: 5.0, ratingCount: 42, amenities: ['WiFi', 'AC', 'Water Heater', 'Balcony', 'Kitchen'], description: 'Stunning 1BHK flat with a beautiful balcony overlooking Kupondole. Top-floor apartment with excellent views, brand new appliances, and high-speed fiber internet. Close to Patan Durbar Square, international restaurants, and excellent transport links.', negotiable: true, sqft: 560 },
  { key: 3, landlordKey: 3, title: 'Single room with meals, Lagankhel', price: 6000, location: 'Lagankhel, Lalitpur', area: 'Lagankhel', type: 'Single', badge: 'Best Value', verified: true, rating: 4.7, ratingCount: 31, amenities: ['WiFi', 'Meals', 'Laundry', 'Water Heater'], description: 'Cozy single room in a family home. Dal bhat with sabji (lunch and dinner) included in the rent. Perfect for students. The room is quiet, well-furnished, and the host family is very friendly and helpful.', negotiable: false, sqft: 160 },
  { key: 4, landlordKey: 4, title: '2BHK flat near Tribhuvan University', price: 15000, location: 'Kirtipur, Kathmandu', area: 'Kirtipur', type: '2BHK', verified: true, rating: 4.4, ratingCount: 12, amenities: ['WiFi', 'Parking', 'Kitchen', 'Balcony'], description: 'Modern 2BHK flat ideal for two working professionals or a small family. Just 10 minutes from TU campus by local bus. Spacious living room, fully equipped kitchen, and two good-sized bedrooms with ample storage.', negotiable: true, sqft: 720 },
  { key: 5, landlordKey: 1, title: 'Studio apartment, Thamel', price: 18000, location: 'Thamel, Kathmandu', area: 'Thamel', type: 'Studio', badge: 'New', verified: false, rating: 3.9, ratingCount: 7, amenities: ['WiFi', 'AC', 'Furnished'], description: 'Modern studio apartment in the heart of Thamel. Fully furnished with a kitchenette, dedicated workspace, and fast fiber internet. Great for expats, digital nomads, and short-term stays.', negotiable: false, sqft: 320 },
  { key: 6, landlordKey: 2, title: 'Shared room near Koteshwor', price: 4500, location: 'Koteshwor, Kathmandu', area: 'Koteshwor', type: 'Shared', verified: true, rating: 4.1, ratingCount: 22, amenities: ['WiFi', 'Water Heater'], description: 'Affordable shared room in a clean flat with two other young professionals. Safe, quiet neighborhood with excellent bus connectivity to major areas. Shared kitchen and bathrooms maintained to a high standard.', negotiable: false, sqft: 180 },
  { key: 7, landlordKey: 3, title: 'Furnished 1BHK with mountain view', price: 11500, location: 'Suryabinayak, Bhaktapur', area: 'Suryabinayak', type: '1BHK', verified: true, rating: 4.8, ratingCount: 29, amenities: ['WiFi', 'Furnished', 'Parking', 'Balcony'], description: 'Stunning mountain view from this fully furnished 1BHK. The balcony is perfect for morning tea. Quiet location with easy highway access — only 25 minutes to Kathmandu. New construction with 24/7 security.', negotiable: true, sqft: 490 },
  { key: 8, landlordKey: 4, title: 'Premium 2BHK in Sanepa', price: 22000, location: 'Sanepa, Lalitpur', area: 'Sanepa', type: '2BHK', badge: 'Featured', verified: true, rating: 4.9, ratingCount: 38, amenities: ['WiFi', 'AC', 'Water Heater', 'Kitchen', 'Parking', 'Balcony'], description: 'Premium top-floor 2BHK in upscale Sanepa. Brand new appliances, designer interiors, and a spectacular terrace. 24/7 security, covered parking, and dedicated generator backup. Walking distance to UN offices and international schools.', negotiable: false, sqft: 880 },
];

// Real interior photos for seeded rooms (hosted on Unsplash). `fileUrl()` passes full http URLs through unchanged.
const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;
const roomPhotosByKey: Record<number, string[]> = {
  1: [img('1560448204-e02f11c3d0e2'), img('1522708323590-d24dbb6b0267')],
  2: [img('1502672260266-1c1ef2d93688'), img('1493809842364-78817add7ffb')],
  3: [img('1567767292278-a4f21aa2d36e'), img('1560184897-ae75f418493e')],
  4: [img('1560185007-cde436f6a4d0'), img('1522708323590-d24dbb6b0267'), img('1556911220-bff31c812dba')],
  5: [img('1554995207-c18c203602cb'), img('1586023492125-27b2c045efd7')],
  6: [img('1560184897-ae75f418493e'), img('1567767292278-a4f21aa2d36e')],
  7: [img('1493809842364-78817add7ffb'), img('1502672260266-1c1ef2d93688')],
  8: [img('1586023492125-27b2c045efd7'), img('1556911220-bff31c812dba'), img('1522708323590-d24dbb6b0267')],
};

const conversationSeeds = [
  {
    landlordKey: 1,
    roomKey: 2,
    messages: [
      { fromRenter: true, text: "Hi, I'm interested in your room in Lalitpur. Is it still available?" },
      { fromRenter: false, text: 'Yes, it’s available! When would you like to visit?' },
      { fromRenter: true, text: 'Can I visit this weekend? Saturday afternoon works best for me.' },
      { fromRenter: false, text: 'Sure, you can visit tomorrow at 4pm' },
    ],
  },
  {
    landlordKey: 3,
    roomKey: 3,
    messages: [
      { fromRenter: true, text: 'What kind of meals are included in the rent?' },
      { fromRenter: false, text: 'Dal bhat + sabji twice a day' },
    ],
  },
  {
    landlordKey: 2,
    roomKey: 6,
    messages: [
      { fromRenter: true, text: 'Is there parking available near the flat?' },
      { fromRenter: false, text: 'We have parking for 2 bikes and 1 car' },
    ],
  },
];

const KNOWN_SEED_EMAILS = [
  'mohan.kc@example.com',
  'sunita.sharma@example.com',
  'ramesh.thapa@example.com',
  'puja.adhikari@example.com',
  'renter@example.com',
  'admin@example.com',
];

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const userModel = app.get<Model<User>>(getModelToken(User.name));
  const roomModel = app.get<Model<Room>>(getModelToken(Room.name));
  const conversationModel = app.get<Model<Conversation>>(getModelToken(Conversation.name));
  const messageModel = app.get<Model<Message>>(getModelToken(Message.name));
  const savedRoomModel = app.get<Model<SavedRoom>>(getModelToken(SavedRoom.name));
  const savedSearchModel = app.get<Model<SavedSearch>>(getModelToken(SavedSearch.name));
  const reviewModel = app.get<Model<Review>>(getModelToken(Review.name));
  const reportModel = app.get<Model<Report>>(getModelToken(Report.name));
  const supportMessageModel = app.get<Model<SupportMessage>>(getModelToken(SupportMessage.name));

  // Safety check: this script wipes the rooms/users/conversations collections entirely.
  // If anything beyond the known demo accounts exists (i.e. a real user signed up and
  // posted real listings), refuse to run unless explicitly forced — this script doesn't
  // distinguish "seed data" from "real data" once they're in the same collection, so the
  // only safe default is to stop and ask a human to confirm.
  const unknownUsers = await userModel.countDocuments({ email: { $nin: KNOWN_SEED_EMAILS } });
  const roomCount = await roomModel.countDocuments({});
  const forced = process.argv.includes('--force');

  if ((unknownUsers > 0 || roomCount > 8) && !forced) {
    console.error(
      `Refusing to run: found ${unknownUsers} user(s) beyond the known demo accounts and ${roomCount} room(s) total. ` +
        'This looks like real data, not just seed data. If you are SURE you want to wipe everything ' +
        'and reset to demo data, re-run with --force.',
    );
    await app.close();
    process.exit(1);
  }

  console.log('Clearing existing seed-able collections...');
  await Promise.all([
    userModel.deleteMany({}),
    roomModel.deleteMany({}),
    conversationModel.deleteMany({}),
    messageModel.deleteMany({}),
    savedRoomModel.deleteMany({}),
    savedSearchModel.deleteMany({}),
    reviewModel.deleteMany({}),
    reportModel.deleteMany({}),
    supportMessageModel.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash('password123', 12);

  console.log('Seeding landlords...');
  const landlordIdByKey = new Map<number, string>();
  for (const seed of landlordSeeds) {
    const landlord = await userModel.create({
      fullName: seed.name,
      email: seed.email,
      phone: '98' + String(10000000 + seed.key).slice(0, 8),
      passwordHash,
      role: 'landlord',
      idVerified: seed.verified,
      responseTime: seed.responseTime,
      responseRate: seed.responseRate,
      rating: seed.rating,
      ratingCount: seed.ratingCount,
      about: seed.about,
    });
    landlordIdByKey.set(seed.key, landlord._id.toString());
  }

  console.log('Seeding a demo renter and admin...');
  const renter = await userModel.create({
    fullName: 'Demo Renter',
    email: 'renter@example.com',
    phone: '9800000000',
    passwordHash,
    role: 'renter',
    preferredAreas: ['Patan', 'Thamel'],
    budgetMin: 5000,
    budgetMax: 15000,
  });
  await userModel.create({
    fullName: 'Admin',
    email: 'admin@example.com',
    phone: '9811111111',
    passwordHash,
    role: 'admin',
  });

  console.log('Seeding rooms...');
  const roomIdByKey = new Map<number, string>();
  for (const seed of roomSeeds) {
    const room = await roomModel.create({
      title: seed.title,
      description: seed.description,
      price: seed.price,
      negotiable: seed.negotiable,
      location: seed.location,
      area: seed.area,
      type: seed.type,
      sqft: seed.sqft,
      amenities: seed.amenities,
      photos: roomPhotosByKey[seed.key] ?? [],
      availableFrom: new Date(),
      landlordId: landlordIdByKey.get(seed.landlordKey),
      badge: seed.badge,
      verified: seed.verified,
      verificationStatus: seed.verified ? 'approved' : 'pending',
      rating: seed.rating,
      ratingCount: seed.ratingCount,
    });
    roomIdByKey.set(seed.key, room._id.toString());
  }

  console.log('Seeding conversations and messages...');
  for (const seed of conversationSeeds) {
    const conversation = await conversationModel.create({
      renterId: renter._id,
      landlordId: landlordIdByKey.get(seed.landlordKey),
      roomId: roomIdByKey.get(seed.roomKey),
    });

    let lastMessage = '';
    for (const m of seed.messages) {
      const senderId = m.fromRenter ? renter._id : landlordIdByKey.get(seed.landlordKey);
      const message = await messageModel.create({ conversationId: conversation._id, senderId, text: m.text });
      lastMessage = m.text;
      conversation.lastMessageAt = message.createdAt;
    }
    conversation.lastMessage = lastMessage;
    await conversation.save();
  }

  console.log('Seed complete. Demo accounts (password "password123"):');
  console.log('  renter@example.com (renter)');
  console.log('  mohan.kc@example.com (landlord)');
  console.log('  admin@example.com (admin)');

  await app.close();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
