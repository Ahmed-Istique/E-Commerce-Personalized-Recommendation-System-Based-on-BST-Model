const Footer = () => {
  return (
    <footer className="w-full py-6 mt-auto border-t border-white/20 bg-white/50 backdrop-blur-md shadow-inner">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Left side: Brand + description with gradient accent */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">CR</span>
          </div>
          <span className="text-gray-800 font-medium">
            <span className="font-bold bg-gradient-to-r from-violet-700 to-purple-700 bg-clip-text text-transparent">
              CRCT MODEL
            </span>{' '}
            for personalized recommendation with BST model
          </span>
        </div>

        {/* Right side: Copyright with hover effect */}
        <div className="text-gray-500 text-sm transition-colors duration-200 hover:text-violet-600">
          © 2026 All copyright claims reserved.
        </div>
      </div>
    </footer>
  )
}

export default Footer