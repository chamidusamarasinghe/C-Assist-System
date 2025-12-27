export default function Header() {
  return (
    <header className="bg-white shadow-md px-6 py-4 flex items-center justify-between">
      <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>
      <div className="flex items-center gap-4">
        <input
          type="text"
          placeholder="Search..."
          className="px-3 py-1 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button className="text-sm text-blue-600 hover:underline">Profile</button>
        <button className="text-sm text-red-500 hover:underline">Logout</button>
      </div>
    </header>
  );
}
