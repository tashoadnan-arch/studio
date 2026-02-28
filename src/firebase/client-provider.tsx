'use client';

import React, { useMemo, useEffect, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, getDocs, limit, query } from 'firebase/firestore';
import { medicines as initialMedicines } from '@/lib/inventory-data';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const firebaseServices = useMemo(() => {
    return initializeFirebase();
  }, []);

  useEffect(() => {
    const { auth, firestore } = firebaseServices;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        try {
          await signInAnonymously(auth);
        } catch (error) {
          console.error("Auth: Anonymous sign-in failed", error);
        }
      } else if (!user.isAnonymous) {
        // Only attempt to set role for non-anonymous users
        const userRef = doc(firestore, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          try {
            // Elevation logic for the predefined admin email
            const role = user.email === 'admin@pharmacortex.com' ? 'admin' : 'user';
            
            await setDoc(userRef, {
              uid: user.uid,
              email: user.email || "user@pharmacortex.com",
              role: role,
              createdAt: new Date().toISOString()
            });
          } catch (e) {
            console.error("Firestore: User role assignment failed", e);
          }
        }

        // Seed inventory if empty
        const medicinesRef = collection(firestore, 'medicines');
        const q = query(medicinesRef, limit(1));
        const medicinesSnap = await getDocs(q);

        if (medicinesSnap.empty) {
          const batchPromises = initialMedicines.map((medicine) => {
            const medDocRef = doc(firestore, 'medicines', medicine.id);
            return setDoc(medDocRef, {
              ...medicine,
              lastUpdated: new Date().toISOString(),
              reorderThreshold: 10
            });
          });
          await Promise.all(batchPromises);
        }
      }
    });

    return () => unsubscribe();
  }, [firebaseServices]);

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
    >
      {children}
    </FirebaseProvider>
  );
}
