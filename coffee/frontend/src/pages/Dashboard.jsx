export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-3xl">
        <h1 className="text-3xl font-bold mb-6 text-center">Dashboard</h1>
        <div className="grid grid-cols-2 gap-6">
          <a
            href="/booking"
            className="p-6 bg-green-600 text-white rounded-xl shadow hover:bg-green-700 transition"
          >
            Book a Table
          </a>
          <a
            href="/admin"
            className="p-6 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 transition"
          >
            Admin Panel
          </a>
          <a
            href="/chef"
            className="p-6 bg-orange-600 text-white rounded-xl shadow hover:bg-orange-700 transition"
          >
            Chef Section
          </a>
          <a
            href="/waiter"
            className="p-6 bg-purple-600 text-white rounded-xl shadow hover:bg-purple-700 transition"
          >
            Waiter Section
          </a>
        </div>
      </div>
    </div>
  );
}