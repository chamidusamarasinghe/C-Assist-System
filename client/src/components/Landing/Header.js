import { useNavigate } from 'react-router-dom';

const Header = ({ onNavigate }) => {
  const navigate = useNavigate();
  return (

    <header className="bg-white shadow-sm w-full overflow-hidden ">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-between items-center py-4">
            {/* Logo and Title */}

            <div className="flex items-center flex-shrink-0">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center mr-3">
                {/* logo */}
                
                <span className="text-gray-900 font-bold">🎓</span> 
              </div>
              <span className="text-xl font-bold text-gray-900">C-Assist</span>
            </div>
            <nav className="hidden md:flex flex-wrap space-x-4 mt-4 md:mt-0">
              <button onClick={() => onNavigate('home')} className="text-gray-600 hover:text-gray-900 border-none bg-transparent">
                Home
              </button>
              <button onClick={() => onNavigate('contact')} className="text-gray-600 hover:text-gray-900 border-none bg-transparent">
                About
              </button>
                <button onClick={() => onNavigate('features')} className="text-gray-600 hover:text-gray-900 border-none bg-transparent">
                Features
              </button>
                <button onClick={() => onNavigate('contact')} className="text-gray-600 hover:text-gray-900 border-none bg-transparent">
                Contact
              </button>
            </nav>
            <div className="flex flex-wrap items-center space-x-2 mt-4 md:mt-0">
              <select className="border border-gray-300 rounded-md px-2 py-1 text-sm">
                <option>English</option>
                <option>සිංහල</option>
                <option>Tamil</option>
              </select>
              <div className="space-x-4">
                        <button
                          className="bg-blue-600 text-white px-4 py-2 rounded"
                          onClick={() => navigate('/components/LoginForm')}
                        >
                          Login
                        </button>
                        <button
                          className="bg-green-600 text-white px-4 py-2 rounded"
                          onClick={() => navigate('/create-account')}
                        >
                          Create Account
                        </button>
                      </div>
            </div>
          </div>
        </div>
      </header>
  );
}

export default Header;
