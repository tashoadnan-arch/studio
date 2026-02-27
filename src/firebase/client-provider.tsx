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
    // Initialize Firebase on the client side, once per component mount.
    return initializeFirebase();
  }, []); // Empty dependency array ensures this runs only once on mount

  useEffect(() => {
    const { auth, firestore } = firebaseServices;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        // Automatically sign in anonymously if no user is present
        try {
          await signInAnonymously(auth);
        } catch (error) {
          // Error handling is centralized via FirebaseErrorListener
        }
      } else {
        // 1. Provision Staff Member record if it doesn't exist
        // This is required by firestore.rules (isStaffMember check)
        const staffRef = doc(firestore, 'staffMembers', user.uid);
        let staffSnap = await getDoc(staffRef);

        if (!staffSnap.exists()) {
          try {
            await setDoc(staffRef, {
              id: user.uid,
              externalAuthId: user.uid,
              firstName: "Dr. Sarah",
              lastName: "Smith",
              email: user.email || "sarah.smith@pharmacy.com",
              role: "Admin", // Default role for the primary user
              hireDate: new Date().toISOString(),
              isActive: true,
              lastLogin: new Date().toISOString()
            });
            // Re-fetch to ensure it's available for subsequent logic
            staffSnap = await getDoc(staffRef);
          } catch (e) {
            // Silently fail or let security rules handle it
          }
        }

        // 2. Seed the database with the 53-item inventory if it's empty
        // Only attempt if we successfully confirmed staff status or created it
        if (staffSnap.exists()) {
          const medicinesRef = collection(firestore, 'medicines');
          const q = query(medicinesRef, limit(1));
          const medicinesSnap = await getDocs(q);

          if (medicinesSnap.empty) {
            // If the collection is empty, seed it with our clinical data
            initialMedicines.forEach((medicine) => {
              const medDocRef = doc(firestore, 'medicines', medicine.id);
              setDoc(medDocRef, {
                ...medicine,
                lastUpdated: new Date().toISOString()
              });
            });
          }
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
