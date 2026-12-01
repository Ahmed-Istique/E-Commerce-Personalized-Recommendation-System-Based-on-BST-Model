import { NavLink } from 'react-router-dom'
import { ShoppingBag, Scale, BarChart3 } from 'lucide-react'

const links = [
  { path: '/shop',      icon: ShoppingBag, label: 'Live Demo'      },
  { path: '/compare',   icon: Scale,       label: 'China vs USA'   },
  { path: '/dashboard', icon: BarChart3,   label: 'Dashboard'      },
]

export default function Sidebar() {
  return (
    <aside className="w-20 bg-white/60 backdrop-blur-md border-r border-white/20 shadow-lg flex flex-col items-center py-6 gap-6">
      {links.map((link) => {
        const Icon = link.icon
        return (
          <NavLink
            key={link.path}
            to={link.path}
            title={link.label}
            className={({ isActive }) =>
              `group relative w-12 h-12 flex items-center justify-center rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-200'
                  : 'text-gray-500 hover:bg-white/60 hover:text-violet-600 backdrop-blur-sm'
              }`
            }
          >
            <Icon size={22} strokeWidth={1.8} />
            {/* Tooltip on hover (optional, enhances UX) */}
            <span className="absolute left-full ml-3 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-50">
              {link.label}
            </span>
          </NavLink>
        )
      })}
    </aside>
  )
}