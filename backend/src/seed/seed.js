import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'
import Product from '../models/Product.js'
import Order from '../models/Order.js'
import Review from '../models/Review.js'

dotenv.config()

async function seed() {
  await connectDB()

  // Purge any previously seeded dummy data when resetting
  if (process.argv.includes('--clean')) {
    await Promise.all([
      User.deleteMany({ role: { $ne: 'admin' } }),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Review.deleteMany({}),
    ])
    console.log('Cleared dummy users, products, orders, and reviews')
  }

  // Seed ONLY the Admin User
  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 12
  const adminName = process.env.ADMIN_NAME || 'Shubham Admin'
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@shubhamcarry.com').toLowerCase()
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123'
  const adminPasswordHash = await bcrypt.hash(adminPassword, saltRounds)

  await User.findOneAndUpdate(
    { email: adminEmail },
    {
      name: adminName,
      email: adminEmail,
      phone: '+91 80 4120 8890',
      city: 'Bengaluru',
      passwordHash: adminPasswordHash,
      role: 'admin',
    },
    { upsert: true, new: true }
  )

  console.log('\n=== ADMIN SEED COMPLETE ===')
  console.log(`Admin Email: ${adminEmail}`)
  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error('Seed error:', err)
  process.exit(1)
})
