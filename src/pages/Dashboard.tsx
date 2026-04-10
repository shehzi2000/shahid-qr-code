import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Users, UserCheck, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { handleFirestoreError, OperationType } from '../lib/utils';

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [totalMembers, setTotalMembers] = useState(0);
  const [todayAttendance, setTodayAttendance] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const today = format(new Date(), 'yyyy-MM-dd');

    const membersQuery = isAdmin
      ? query(collection(db, 'members'))
      : query(collection(db, 'members'), where('ownerId', '==', user.uid));

    const attendanceQuery = isAdmin
      ? query(collection(db, 'attendance'), where('date', '==', today))
      : query(collection(db, 'attendance'), where('ownerId', '==', user.uid), where('date', '==', today));

    const unsubscribeMembers = onSnapshot(membersQuery, (snapshot) => {
      setTotalMembers(snapshot.size);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'members', { currentUser: user }));

    const unsubscribeAttendance = onSnapshot(attendanceQuery, (snapshot) => {
      setTodayAttendance(snapshot.size);
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'attendance', { currentUser: user }));

    return () => {
      unsubscribeMembers();
      unsubscribeAttendance();
    };
  }, [user]);

  if (loading) {
    return <div className="animate-pulse flex space-x-4">Loading...</div>;
  }

  const stats = [
    { name: 'Total Members', stat: totalMembers, icon: Users, color: 'bg-blue-500' },
    { name: 'Present Today', stat: todayAttendance, icon: UserCheck, color: 'bg-green-500' },
    { name: 'Absent Today', stat: totalMembers - todayAttendance, icon: Clock, color: 'bg-orange-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dashboard</h1>
      
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((item) => (
          <div key={item.name} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`rounded-md p-3 ${item.color}`}>
                    <item.icon className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">{item.name}</dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">{item.stat}</div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
