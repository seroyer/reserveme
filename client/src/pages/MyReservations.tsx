import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { reservationApi } from '../lib/api';
import { useAuthStore } from '../store/authStore';

export default function MyReservations() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: reservations = [] } = useQuery({
    queryKey: ['my-reservations'],
    queryFn: () => reservationApi.getAll({ userId: user!.id })
  });

  const cancelMutation = useMutation({
    mutationFn: reservationApi.cancel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-reservations'] });
      queryClient.invalidateQueries({ queryKey: ['hardware'] });
      alert('Reservation cancelled successfully');
    }
  });

  const handleCancel = (id: number) => {
    if (confirm('Are you sure you want to cancel this reservation?')) {
      cancelMutation.mutate(id);
    }
  };

  const activeReservations = reservations.filter(
    (r) => r.status === 'confirmed' || r.status === 'pending'
  );

  const pastReservations = reservations.filter(
    (r) => r.status === 'cancelled' || r.status === 'completed' ||
           (r.status === 'confirmed' && new Date(r.endDate) < new Date())
  );

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">
            My Reservations
          </h1>
          <p className="mt-2 text-sm text-gray-700">
            View and manage your hardware reservations
          </p>
        </div>
      </div>

      {/* Active Reservations */}
      <div className="mt-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Active Reservations
        </h2>
        {activeReservations.length > 0 ? (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {activeReservations.map((reservation) => (
                <li key={reservation.id}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-600">
                          {reservation.hardware.name}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          {format(new Date(reservation.startDate), 'PPP p')} -{' '}
                          {format(new Date(reservation.endDate), 'PPP p')}
                        </p>
                        {reservation.notes && (
                          <p className="mt-1 text-sm text-gray-500">
                            Notes: {reservation.notes}
                          </p>
                        )}
                      </div>
                      <div className="ml-4 flex items-center gap-3">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          {reservation.status}
                        </span>
                        <button
                          onClick={() => handleCancel(reservation.id)}
                          disabled={cancelMutation.isPending}
                          className="px-3 py-1 border border-red-300 text-red-700 rounded-md text-sm font-medium hover:bg-red-50 disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="text-center py-8 bg-white shadow rounded-md">
            <p className="text-gray-500">No active reservations</p>
          </div>
        )}
      </div>

      {/* Past Reservations */}
      {pastReservations.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Past Reservations
          </h2>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {pastReservations.map((reservation) => (
                <li key={reservation.id}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {reservation.hardware.name}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          {format(new Date(reservation.startDate), 'PPP')} -{' '}
                          {format(new Date(reservation.endDate), 'PPP')}
                        </p>
                      </div>
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                        {reservation.status}
                      </span>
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
