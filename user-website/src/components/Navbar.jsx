import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart,
  User,
  X,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'

export default function Navbar({ searchQuery, setSearchQuery }) {
  const { cartCount, wishlist, user, logout } = useStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const navigate = useNavigate()

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/collections/all?q=${encodeURIComponent(searchQuery.trim())}`)
    } else {
      navigate('/collections/all')
    }
    setMobileSearchOpen(false)
  }

  const navLinkClass = ({ isActive }) =>
    `whitespace-nowrap text-[13px] transition-colors pb-1 border-b-2 ${
      isActive
        ? 'text-[#141414] font-medium border-[#3A462B]'
        : 'text-[#44423D] border-transparent hover:text-[#141414]'
    }`

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E5E0D8]">
      {/* Main Horizontal Navbar (Exact 9 Navigation Options, no top feature bar) */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Logo + Mobile Hamburger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="xl:hidden p-1.5 -ml-1.5 text-[#141414] hover:bg-[#EFEAE3] rounded-md cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5 stroke-[1.75]" />
          </button>

          <Link to="/" className="flex items-center gap-2.5 group">
            <svg
              viewBox="0 0 36 28"
              className="w-8 h-6 text-[#141414] shrink-0"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2 25L12.5 5L20 19L24.5 11.5L34 25H2Z"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M9.5 25L15 14.5L21 25"
                stroke="#3A462B"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-[15px] sm:text-base font-bold tracking-[0.16em] uppercase text-[#141414]">
              SHUBHAM CARRY
            </span>
          </Link>
        </div>

        {/* Center: Primary Navigation Links (1-6) */}
        <nav className="hidden xl:flex items-center gap-6">
          {/* 1. Home */}
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          {/* 2. Kids Weight-Shift */}
          <NavLink to="/collections/kids-weight-shift" className={navLinkClass}>
            Kids Weight-Shift
          </NavLink>
          {/* 3. Professional Rain-Shield */}
          <NavLink to="/collections/professional-rain-shield" className={navLinkClass}>
            Professional Rain-Shield
          </NavLink>
          {/* 4. Everyday Bottle-Lock */}
          <NavLink to="/collections/everyday-bottle-lock" className={navLinkClass}>
            Everyday Bottle-Lock
          </NavLink>
          {/* 5. Wishlist */}
          <NavLink to="/wishlist" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              <Heart className="w-4 h-4 stroke-[1.6]" />
              Wishlist
              {wishlist.length > 0 && (
                <span className="text-[10px] bg-[#3A462B] text-white px-1.5 py-0.2 rounded-full leading-tight">
                  {wishlist.length}
                </span>
              )}
            </span>
          </NavLink>
          {/* 6. Orders */}
          <NavLink to="/orders" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              <Package className="w-4 h-4 stroke-[1.6]" />
              Orders
            </span>
          </NavLink>
        </nav>

        {/* Right: Search (7), Cart Page Link (8), My Account (9) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* 7. Search (Desktop Pill Input) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center bg-[#EFEAE3] border border-transparent focus-within:border-[#3A462B] rounded-full px-3.5 py-1.5 w-48 lg:w-56 transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-[#5A5751] shrink-0 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for bags..."
              className="bg-transparent text-xs text-[#141414] placeholder-[#7A756D] outline-none w-full"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#7A756D] hover:text-[#141414] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {/* 7b. Search Icon on Mobile */}
          <button
            onClick={() => setMobileSearchOpen((v) => !v)}
            className="md:hidden p-2 text-[#141414] hover:bg-[#EFEAE3] rounded-full cursor-pointer"
            aria-label="Search bags"
          >
            <Search className="w-5 h-5 stroke-[1.6]" />
          </button>

          {/* 8. Cart — Direct Page Link (No Sidebar) */}
          <Link
            to="/cart"
            className="relative p-2 text-[#141414] hover:bg-[#EFEAE3] rounded-full transition-colors"
            aria-label="Shopping cart"
          >
            <ShoppingCart className="w-5 h-5 stroke-[1.6]" />
            <span className="absolute top-0.5 right-0.5 bg-[#3A462B] text-white text-[10px] min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full font-medium">
              {cartCount}
            </span>
          </Link>

          {/* 9. My Account: Redirect to Login when logged out; Shadcn DropdownMenu when logged in */}
          {!user ? (
            <button
              onClick={() => navigate('/auth')}
              className="flex items-center gap-1.5 pl-2.5 pr-3 py-1.5 rounded-full hover:bg-[#EFEAE3] transition-colors text-xs text-[#141414] cursor-pointer"
              aria-label="My Account"
            >
              <User className="w-4 h-4 stroke-[1.7]" />
              <span className="hidden sm:inline font-medium">My Account</span>
            </button>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex items-center gap-1.5 pl-2.5 pr-3 py-1.5 rounded-full hover:bg-[#EFEAE3] transition-colors text-xs text-[#141414] cursor-pointer outline-none"
                  aria-label="My Account"
                >
                  <User className="w-4 h-4 stroke-[1.7]" />
                  <span className="hidden sm:inline font-medium max-w-[100px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#5A5751]" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <p className="font-semibold text-[#141414] truncate">{user.name}</p>
                  <p className="text-[11px] font-normal text-[#6E6A63] truncate">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate('/account')}>
                  Profile & Addresses
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate('/orders')}>
                  My Orders
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate('/wishlist')}>
                  Wishlist ({wishlist.length})
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate('/cart')}>
                  Shopping Cart ({cartCount})
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => {
                    logout()
                    navigate('/')
                  }}
                  className="text-[#991B1B] focus:text-[#991B1B]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Expandable Mobile Search */}
      {mobileSearchOpen && (
        <div className="md:hidden border-t border-[#E5E0D8] bg-[#FAF8F5] px-4 py-3">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2 bg-[#EFEAE3] rounded-full px-3.5 py-2"
          >
            <Search className="w-4 h-4 text-[#5A5751]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for bags..."
              className="flex-1 bg-transparent text-xs outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="text-xs font-medium text-[#3A462B] uppercase tracking-wider cursor-pointer"
            >
              Go
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer Containing All 9 Navigation Options */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-80 max-w-full bg-[#FAF8F5] h-full p-6 flex flex-col justify-between shadow-2xl overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#E5E0D8]">
                <span className="font-bold tracking-[0.18em] text-sm uppercase">SHUBHAM CARRY</span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-5 flex flex-col divide-y divide-[#EFEAE3] text-sm">
                <Link to="/" onClick={() => setMobileMenuOpen(false)} className="py-3 font-medium">
                  Home
                </Link>
                <Link
                  to="/collections/kids-weight-shift"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3"
                >
                  Kids Weight-Shift
                </Link>
                <Link
                  to="/collections/professional-rain-shield"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3"
                >
                  Professional Rain-Shield
                </Link>
                <Link
                  to="/collections/everyday-bottle-lock"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3"
                >
                  Everyday Bottle-Lock
                </Link>
                <Link
                  to="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 flex items-center justify-between"
                >
                  <span>Wishlist</span>
                  <span className="text-xs text-[#5A5751]">({wishlist.length})</span>
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3"
                >
                  Orders
                </Link>
                <Link
                  to="/collections/all"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3"
                >
                  Search Catalog
                </Link>
                <Link
                  to="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 flex items-center justify-between"
                >
                  <span>Cart</span>
                  <span className="text-xs text-[#5A5751]">({cartCount})</span>
                </Link>
                <Link
                  to={user ? '/account' : '/auth'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3"
                >
                  {user ? 'My Account' : 'My Account (Sign In)'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
