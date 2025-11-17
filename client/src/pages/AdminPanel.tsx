import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { hardwareApi, reservationApi } from '../lib/api';
import type { CreateHardwareRequest } from '@reserveme/shared';

export default function AdminPanel() {
  const [showAddHardware, setShowAddHardware] = useState(false);
  const [activeTab, setActiveTab] = useState<'hardware' | 'reservations'>('hardware');
  const queryClient = useQueryClient();

  const { data: hardware = [] } = useQuery({
    queryKey: ['hardware'],
    queryFn: () => hardwareApi.getAll()
  });

  const { data: allReservations = [] } = useQuery({
    queryKey: ['all-reservations'],
    queryFn: () => reservationApi.getAll()
  });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    imageUrl: ''
  });

  const createHardwareMutation = useMutation({
    mutationFn: hardwareApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hardware'] });
      setShowAddHardware(false);
      setFormData({ name: '', description: '', category: '', imageUrl: '' });
      alert('Hardware added successfully!');
    }
  });

  const deleteHardwareMutation = useMutation({
    mutationFn: hardwareApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hardware'] });
      alert('Hardware deleted successfully');
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'available' | 'maintenance' }) =>
      hardwareApi.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hardware'] });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: CreateHardwareRequest = {
      name: formData.name,
      description: formData.description,
      category: formData.category,
      imageUrl: formData.imageUrl || undefined
    };
    createHardwareMutation.mutate(data);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this hardware? This will also delete all associated reservations.')) {
      deleteHardwareMutation.mutate(id);
    }
  };

  const handleStatusChange = (id: number, status: 'available' | 'maintenance') => {
    updateStatusMutation.mutate({ id, status });
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Admin Panel</h1>
          <p className="mt-2 text-sm text-gray-700">
            Manage hardware inventory and view all reservations
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('hardware')}
            className={`${
              activeTab === 'hardware'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            Hardware Management
          </button>
          <button
            onClick={() => setActiveTab('reservations')}
            className={`${
              activeTab === 'reservations'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            All Reservations
          </button>
        </nav>
      </div>

      {/* Hardware Management Tab */}
      {activeTab === 'hardware' && (
        <div className="mt-8">
          <div className="mb-4">
            <button
              onClick={() => setShowAddHardware(!showAddHardware)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              {showAddHardware ? 'Cancel' : 'Add Hardware'}
            </button>
          </div>

          {showAddHardware && (
            <div className="mb-6 bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Add New Hardware
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Category
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={3}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Image URL (optional)
                  </label>
                  <input
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, imageUrl: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={createHardwareMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
                >
                  {createHardwareMutation.isPending ? 'Adding...' : 'Add Hardware'}
                </button>
              </form>
            </div>
          )}

          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {hardware.map((item) => (
                <li key={item.id}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {item.name}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          {item.description}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {item.category}
                          </span>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              item.status === 'available'
                                ? 'bg-green-100 text-green-800'
                                : item.status === 'maintenance'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4 flex items-center gap-2">
                        <select
                          value={item.status}
                          onChange={(e) =>
                            handleStatusChange(
                              item.id,
                              e.target.value as 'available' | 'maintenance'
                            )
                          }
                          className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                        >
                          <option value="available">Available</option>
                          <option value="maintenance">Maintenance</option>
                        </select>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={deleteHardwareMutation.isPending}
                          className="px-3 py-1 border border-red-300 text-red-700 rounded-md text-sm font-medium hover:bg-red-50 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* All Reservations Tab */}
      {activeTab === 'reservations' && (
        <div className="mt-8">
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {allReservations.map((reservation) => (
                <li key={reservation.id}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-600">
                          {reservation.hardware.name}
                        </p>
                        <p className="mt-1 text-sm text-gray-900">
                          User: {reservation.user.name} ({reservation.user.email})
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
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          reservation.status === 'confirmed'
                            ? 'bg-green-100 text-green-800'
                            : reservation.status === 'cancelled'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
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
