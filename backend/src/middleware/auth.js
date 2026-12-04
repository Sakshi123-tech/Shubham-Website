import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET || 'shubham_carry_super_secret_jwt_key_2026',
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  )
}

export async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || ''
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required' })
    }
    const token = header.slice(7)
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'shubham_carry_super_secret_jwt_key_2026'
    )
    const user = await User.findById(decoded.id).select('-passwordHash')
    if (!user) {
      return res.status(401).json({ message: 'User account not found' })
    }
    if (decoded.role && decoded.role !== user.role) {
      return res.status(403).json({ message: 'Role mismatch: please sign in again' })
    }
    req.user = user
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session token' })
  }
}

// Generic Role-Based Access Control (RBAC) guard
export function requireRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' })
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden: requires role [${allowedRoles.join(', ')}]`,
      })
    }
    next()
  }
}

export const adminOnly = requireRoles('admin')
export const customerOnly = requireRoles('user')
