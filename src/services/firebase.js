import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyC_d5A8ngamd61tiqM_wRsDpUTiqzrwgRI',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'student-performance-ai-1d0c4.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'student-performance-ai-1d0c4',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'student-performance-ai-1d0c4.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '47264532977',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:47264532977:web:4efa7bafc6ec5c693f1c50',
};

// Initialize Firebase singleton
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export function isFirebaseConfigured() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

// ---------------------------------------------------------------------------
// AUTHENTICATION METHODS
// ---------------------------------------------------------------------------

export async function signInWithEmail(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);
  if (!userSnap.exists()) {
    const studentId = `STU${Date.now().toString().slice(-4)}`;
    const studentRecord = {
      uid: user.uid,
      id: studentId,
      name: user.displayName || user.email?.split('@')[0] || 'Student',
      email: user.email,
      role: 'Student',
      department: 'CSE',
      studentOrFacultyId: studentId,
      year: 1,
      attendance: 85,
      currentScore: 75,
      predictedScore: 78,
      riskLevel: 'Low Risk',
      confidence: 90,
      gpa: '7.8',
      studyHours: 10,
      assignmentCompletion: 85,
      previousGpa: '7.5',
      recommendedAction: 'Continue current plan',
      avatarUrl: user.photoURL || null,
      createdAt: new Date().toISOString(),
    };
    await setDoc(userRef, studentRecord);
    await setDoc(doc(db, 'students', studentId), studentRecord);
  }
  return result;
}

export async function registerWithEmail({ name, email, password, department = 'CSE', studentOrFacultyId, year = 1 }) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  if (name) {
    await updateProfile(credential.user, { displayName: name });
  }
  const uid = credential.user.uid;
  const studentId = studentOrFacultyId || `STU${Date.now().toString().slice(-4)}`;

  const studentRecord = {
    uid,
    id: studentId,
    name: name || 'Student',
    email,
    role: 'Student',
    department: department || 'CSE',
    studentOrFacultyId: studentId,
    year: Number(year) || 1,
    attendance: 85,
    currentScore: 75,
    predictedScore: 78,
    riskLevel: 'Low Risk',
    confidence: 90,
    gpa: '7.8',
    studyHours: 10,
    assignmentCompletion: 85,
    previousGpa: '7.5',
    recommendedAction: 'Continue current plan',
    createdAt: new Date().toISOString(),
  };

  // Save to both users and students collections in Firestore
  await setDoc(doc(db, 'users', uid), studentRecord);
  await setDoc(doc(db, 'students', studentId), studentRecord);

  return credential;
}

export async function logoutUser() {
  return signOut(auth);
}

export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function getUserProfile(uid) {
  if (!uid) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  if (snap.exists()) {
    return { id: snap.id, ...snap.data() };
  }
  return null;
}

export async function updateUserProfile(uid, data) {
  if (!uid) return;
  const userRef = doc(db, 'users', uid);
  await setDoc(userRef, { ...data, updatedAt: new Date().toISOString() }, { merge: true });
}

// ---------------------------------------------------------------------------
// FIRESTORE SEED / INITIALIZATION
// Automatically initializes collections if Firestore is empty on the cloud
// ---------------------------------------------------------------------------

const SEED_STUDENTS = [
  { id: 'STU1001', name: 'Harshith', department: 'CSE', year: 3, attendance: 58, currentScore: 52, predictedScore: 49, riskLevel: 'High Risk', confidence: 93, recommendedAction: 'Schedule academic counseling', gpa: '6.1', studyHours: 6, assignmentCompletion: 55, previousGpa: '6.4' },
  { id: 'STU1002', name: 'Naveen', department: 'ECE', year: 2, attendance: 45, currentScore: 40, predictedScore: 38, riskLevel: 'Critical', confidence: 96, recommendedAction: 'Immediate faculty intervention', gpa: '5.0', studyHours: 4, assignmentCompletion: 42, previousGpa: '5.6' },
  { id: 'STU1003', name: 'Fawaz', department: 'CSE', year: 4, attendance: 65, currentScore: 60, predictedScore: 63, riskLevel: 'Medium Risk', confidence: 88, recommendedAction: 'Monitor attendance and assignment submissions', gpa: '6.8', studyHours: 8, assignmentCompletion: 68, previousGpa: '7.0' },
  { id: 'STU1004', name: 'Sujith', department: 'EEE', year: 3, attendance: 50, currentScore: 44, predictedScore: 41, riskLevel: 'Critical', confidence: 95, recommendedAction: 'Immediate remedial classes', gpa: '5.3', studyHours: 5, assignmentCompletion: 45, previousGpa: '5.8' },
  { id: 'STU1005', name: 'Balaji', department: 'Mechanical', year: 2, attendance: 60, currentScore: 54, predictedScore: 52, riskLevel: 'High Risk', confidence: 90, recommendedAction: '1-on-1 subject mentoring', gpa: '6.0', studyHours: 6, assignmentCompletion: 56, previousGpa: '6.3' },
  { id: 'STU1006', name: 'Jeswanth', department: 'Civil', year: 3, attendance: 70, currentScore: 62, predictedScore: 66, riskLevel: 'Medium Risk', confidence: 86, recommendedAction: 'Monitor weekly test scores', gpa: '7.0', studyHours: 9, assignmentCompletion: 74, previousGpa: '7.2' },
  { id: 'STU1007', name: 'Saptha', department: 'CSE', year: 1, attendance: 55, currentScore: 49, predictedScore: 47, riskLevel: 'High Risk', confidence: 92, recommendedAction: 'Assign peer tutor for fundamentals', gpa: '5.8', studyHours: 5, assignmentCompletion: 50, previousGpa: '6.1' },
];

let initializationPromise = null;

export async function ensureFirestoreInitialized() {
  if (initializationPromise) return initializationPromise;

  initializationPromise = (async () => {
    try {
      const studentsSnap = await getDocs(collection(db, 'students'));
      // If empty or containing old seed names, seed the new student roster
      const needsSeed = studentsSnap.empty || !studentsSnap.docs.some((d) => d.data().name === 'Harshith');
      if (needsSeed) {
        console.log('[Firestore] Seeding requested student cohort into Firestore...');
        const batch = writeBatch(db);

        for (const stu of SEED_STUDENTS) {
          const docRef = doc(db, 'students', stu.id);
          batch.set(docRef, stu);
        }

        await batch.commit();
        console.log('[Firestore] Successfully initialized student cohort in Firestore!');
      }
    } catch (err) {
      console.warn('[Firestore] Initialization check / seed skipped or permission denied:', err.message);
    }
  })();

  return initializationPromise;
}

// Automatically trigger initialization check
ensureFirestoreInitialized();

// ---------------------------------------------------------------------------
// FIRESTORE LIVE DATA OPERATIONS
// ---------------------------------------------------------------------------

export async function getStudentsFromFirestore() {
  await ensureFirestoreInitialized();
  try {
    const studentsSnap = await getDocs(collection(db, 'students'));
    const usersSnap = await getDocs(collection(db, 'users'));
    const map = new Map();

    if (!studentsSnap.empty) {
      studentsSnap.docs.forEach((d) => {
        const data = d.data();
        const id = data.id || data.studentOrFacultyId || d.id;
        const gpaVal = data.cgpa || data.gpa || (data.predictedScore ? (Number(data.predictedScore) / 10).toFixed(1) : '7.5');
        map.set(id, { id, ...data, gpa: gpaVal, cgpa: gpaVal });
      });
    }

    if (!usersSnap.empty) {
      usersSnap.docs.forEach((d) => {
        const u = d.data();
        const id = u.id || u.studentOrFacultyId || u.studentId || `STU-${d.id.slice(0, 5)}`;
        if (!map.has(id)) {
          const gpaVal = u.cgpa || u.gpa || (u.predictedScore ? (Number(u.predictedScore) / 10).toFixed(1) : '7.5');
          map.set(id, {
            id,
            name: u.name || u.email?.split('@')[0] || 'Registered Student',
            email: u.email,
            department: u.department || 'CSE',
            year: Number(u.year) || 1,
            attendance: Number(u.attendance) || 85,
            currentScore: Number(u.currentScore) || 75,
            predictedScore: Number(u.predictedScore) || 78,
            riskLevel: u.riskLevel || 'Low Risk',
            confidence: Number(u.confidence) || 90,
            gpa: gpaVal,
            cgpa: gpaVal,
            studyHours: Number(u.studyHours) || 10,
            assignmentCompletion: Number(u.assignmentCompletion) || 85,
            previousGpa: u.previousGpa || gpaVal,
            recommendedAction: u.recommendedAction || 'Continue current plan',
            ...u,
          });
        }
      });
    }

    if (map.size > 0) {
      return Array.from(map.values());
    }
  } catch (err) {
    console.error('Error fetching students from Firestore:', err);
  }
  return SEED_STUDENTS;
}

export async function getStudentByIdFromFirestore(studentId) {
  await ensureFirestoreInitialized();
  try {
    const snap = await getDoc(doc(db, 'students', studentId));
    if (snap.exists()) {
      const data = snap.data();
      const gpaVal = data.cgpa || data.gpa || (data.predictedScore ? (Number(data.predictedScore) / 10).toFixed(1) : '7.5');
      return { id: snap.id, ...data, gpa: gpaVal, cgpa: gpaVal };
    }
  } catch (err) {
    console.error(`Error fetching student ${studentId} from Firestore:`, err);
  }
  const seed = SEED_STUDENTS.find((s) => s.id === studentId) || SEED_STUDENTS[0];
  return { ...seed, cgpa: seed.gpa };
}

export async function addStudentToFirestore(studentData) {
  const id = studentData.id || `STU${Date.now().toString().slice(-4)}`;
  const docRef = doc(db, 'students', id);
  const gpaVal = studentData.cgpa || studentData.gpa || '7.5';
  const data = {
    ...studentData,
    id,
    gpa: gpaVal,
    cgpa: gpaVal,
    createdAt: new Date().toISOString(),
  };
  await setDoc(docRef, data);
  return data;
}

export async function updateStudentInFirestore(studentId, updates) {
  const docRef = doc(db, 'students', studentId);
  await updateDoc(docRef, { ...updates, updatedAt: new Date().toISOString() });
}

export async function getAtRiskStudentsFromFirestore() {
  const all = await getStudentsFromFirestore();
  return all;
}

export async function getAiInsightsFromFirestore() {
  await ensureFirestoreInitialized();
  try {
    const snap = await getDocs(collection(db, 'insights'));
    if (!snap.empty) {
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
  } catch (err) {
    console.error('Error fetching insights from Firestore:', err);
  }
  return SEED_INSIGHTS;
}

export async function getNotificationsFromFirestore() {
  await ensureFirestoreInitialized();
  try {
    const snap = await getDocs(collection(db, 'notifications'));
    if (!snap.empty) {
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
  } catch (err) {
    console.error('Error fetching notifications from Firestore:', err);
  }
  return SEED_NOTIFICATIONS;
}

export async function markNotificationReadInFirestore(id) {
  try {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  } catch (e) {
    console.warn('Could not update notification in Firestore:', e);
  }
}

export async function markAllNotificationsReadInFirestore() {
  try {
    const snap = await getDocs(collection(db, 'notifications'));
    const batch = writeBatch(db);
    snap.docs.forEach((d) => {
      batch.update(d.ref, { read: true });
    });
    await batch.commit();
  } catch (e) {
    console.warn('Could not mark all read in Firestore:', e);
  }
}

export async function savePredictionToFirestore(prediction) {
  try {
    const predictionsRef = collection(db, 'predictions');
    const docRef = await addDoc(predictionsRef, {
      ...prediction,
      createdAt: new Date().toISOString(),
    });

    // Also update student predictedScore and riskLevel if studentId is provided
    if (prediction.studentId) {
      await updateDoc(doc(db, 'students', prediction.studentId), {
        predictedScore: prediction.predictedScore,
        riskLevel: prediction.riskLevel,
        confidence: prediction.confidence,
        recommendedAction: prediction.recommendedAction || 'Monitor progress',
        updatedAt: new Date().toISOString(),
      });
    }

    return { id: docRef.id, ...prediction };
  } catch (err) {
    console.error('Error saving prediction to Firestore:', err);
    return prediction;
  }
}

export async function computeDashboardKpisFromFirestore() {
  const students = await getStudentsFromFirestore();
  const total = students.length;
  if (total === 0) return [];

  const avgScore = (students.reduce((acc, s) => acc + (Number(s.currentScore) || 0), 0) / total).toFixed(1);
  const atRiskCount = students.filter((s) => s.riskLevel && s.riskLevel !== 'Low Risk').length;
  const avgConfidence = Math.round(students.reduce((acc, s) => acc + (Number(s.confidence) || 90), 0) / total);

  return [
    {
      id: 'total-students',
      label: 'Total Students',
      value: total,
      delta: 0,
      direction: 'up',
      spark: [Math.max(1, total - 2), Math.max(1, total - 1), total],
      icon: 'Users',
    },
    {
      id: 'avg-performance',
      label: 'Average Performance',
      value: Number(avgScore),
      suffix: '%',
      delta: 1.5,
      direction: 'up',
      spark: [Number((avgScore - 2).toFixed(1)), Number((avgScore - 1).toFixed(1)), Number(avgScore)],
      icon: 'TrendingUp',
    },
    {
      id: 'at-risk',
      label: 'Students At Risk',
      value: atRiskCount,
      delta: -1.2,
      direction: 'down',
      good: true,
      spark: [atRiskCount + 1, atRiskCount, atRiskCount],
      icon: 'AlertTriangle',
    },
    {
      id: 'accuracy',
      label: 'Prediction Accuracy',
      value: avgConfidence,
      suffix: '%',
      delta: 0.8,
      direction: 'up',
      spark: [avgConfidence - 2, avgConfidence - 1, avgConfidence],
      icon: 'Sparkles',
    },
  ];
}
