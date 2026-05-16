export default function AdminPanel() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-4xl">
        <h1 className="text-3xl font-bold mb-6 text-center">Admin Panel</h1>
        <p className="text-gray-600 text-center mb-6">
          Manage users, bookings, and roles here.
        </p>
        <div className="grid grid-cols-2 gap-6">
          <div className="p-6 bg-blue-100 rounded-xl shadow">User Management</div>
          <div className="p-6 bg-green-100 rounded-xl shadow">Booking Management</div>
          <div className="p-6 bg-yellow-100 rounded-xl shadow">Chef Access</div>
          <div className="p-6 bg-purple-100 rounded-xl shadow">Waiter Access</div>
        </div>
      </div>
    </div>
  );
}