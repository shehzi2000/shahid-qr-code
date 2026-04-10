import React, { useEffect, useState, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { collection, query, where, getDocs, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import { handleFirestoreError, OperationType } from '../lib/utils';
import { CheckCircle, XCircle } from 'lucide-react';

export default function Scanner() {
  const { user, isAdmin } = useAuth();
  const [scanResult, setScanResult] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const processingRef = useRef(false);

  useEffect(() => {
    if (!user) return;

    const onScanSuccess = async (decodedText: string) => {
      if (processingRef.current || !user) return;
      processingRef.current = true;
      setIsProcessing(true);

      try {
        // Find member by QR Code ID
        const membersRef = collection(db, 'members');
        const q = isAdmin
          ? query(membersRef, where('qrCodeId', '==', decodedText))
          : query(membersRef, where('qrCodeId', '==', decodedText), where('ownerId', '==', user.uid));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          setScanResult({ type: 'error', message: 'Invalid QR Code or Member not found.' });
          setTimeout(() => {
            setIsProcessing(false);
            processingRef.current = false;
          }, 3000);
          return;
        }

        const memberDoc = querySnapshot.docs[0];
        const memberData = memberDoc.data();
        const today = format(new Date(), 'yyyy-MM-dd');
        const now = Date.now();

        // Check attendance for today
        const attendanceRef = collection(db, 'attendance');
        const attQuery = isAdmin
          ? query(attendanceRef, where('memberId', '==', memberData.memberId), where('date', '==', today))
          : query(attendanceRef, where('memberId', '==', memberData.memberId), where('date', '==', today), where('ownerId', '==', user.uid));
        const attSnapshot = await getDocs(attQuery);

        if (attSnapshot.empty) {
          // First scan today -> Mark IN
          await addDoc(collection(db, 'attendance'), {
            memberId: memberData.memberId,
            memberName: memberData.name,
            date: today,
            timeIn: now,
            ownerId: user.uid
          });
          setScanResult({ type: 'success', message: `${memberData.name} marked IN.` });
        } else {
          const attDoc = attSnapshot.docs[0];
          const attData = attDoc.data();

          if (attData.timeOut) {
            // Already marked out
            setScanResult({ type: 'error', message: `${memberData.name} is already marked OUT for today.` });
          } else {
            // Second scan today -> Mark OUT
            await updateDoc(doc(db, 'attendance', attDoc.id), {
              timeOut: now
            });
            setScanResult({ type: 'success', message: `${memberData.name} marked OUT.` });
          }
        }
      } catch (error) {
        console.error(error);
        setScanResult({ type: 'error', message: 'An error occurred while processing.' });
      }

      // Reset processing after 3 seconds to allow next scan
      setTimeout(() => {
        setScanResult(null);
        setIsProcessing(false);
        processingRef.current = false;
      }, 3000);
    };

    const onScanFailure = (error: any) => {
      // Ignore frequent scan failures (when no QR code is in sight)
    };

    scannerRef.current = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );

    scannerRef.current.render(onScanSuccess, onScanFailure);

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
  }, [user]);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6 text-center">QR Scanner</h1>
      
      <div className="bg-white p-4 rounded-lg shadow-sm border mb-6">
        <div id="qr-reader" className="w-full"></div>
      </div>

      {scanResult && (
        <div className={`p-4 rounded-md flex items-center justify-center gap-2 ${
          scanResult.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {scanResult.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
          <span className="font-medium">{scanResult.message}</span>
        </div>
      )}
      
      {isProcessing && !scanResult && (
        <div className="text-center text-gray-500 mt-4">
          Processing scan...
        </div>
      )}
    </div>
  );
}
