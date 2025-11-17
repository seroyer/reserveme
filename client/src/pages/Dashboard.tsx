import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { hardwareApi, reservationApi } from '../lib/api';
import { useAuthStore } from '../store/authStore';

export default function Dashboard() {
  const { user } = useAuthStore();

  const { data: hardware = [] } = useQuery({
    queryKey: ['hardware'],
    queryFn: () => hardwareApi.getAll()
  });

  const { data: myReservations = [] } = useQuery({
    queryKey: ['my-reservations'],
    queryFn: () => reservationApi.getAll({ userId: user!.id })
  });

  const activeReservations = myReservations.filter(
    (r) => r.status === 'confirmed' && new Date(r.endDate) > new Date()
  );

  const upcomingReservations = activeReservations
    .filter((r) => new Date(r.startDate) > new Date())
    .slice(0, 5);

  const availableHardware = hardware.filter((h) => h.status === 'available');

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">
            Welcome, {user?.name}!
          </h1>
          <p className="mt-2 text-sm text-gray-700">
            Overview of your reservations and available hardware
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-1">
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Active Reservations
                </dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">
                  {activeReservations.length}
                </dd>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-1">
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Available Hardware
                </dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">
                  {availableHardware.length}
                </dd>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-1">
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Total Hardware
                </dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">
                  {hardware.length}
                </dd>
              </div>
            </div>
          </div>
        </div>
      </div>

      {upcomingReservations.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Upcoming Reservations
          </h2>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {upcomingReservations.map((reservation) => (
                <li key={reservation.id}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-600 truncate">
                          {reservation.hardware.name}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          {format(new Date(reservation.startDate), 'PPP')} -{' '}
                          {format(new Date(reservation.endDate), 'PPP')}
                        </p>
                      </div>
                      <div className="ml-2 flex-shrink-0">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          {reservation.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
