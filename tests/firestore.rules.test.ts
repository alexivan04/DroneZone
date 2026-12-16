// Ruleaza in Firebase Emulator Suite: npm run test:rules
import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';

let env: RulesTestEnvironment;
const as = (uid: string) => env.authenticatedContext(uid).firestore();
const visitor = () => env.unauthenticatedContext().firestore();

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-dronezone',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, 'users/ana'), { uid: 'ana', role: 'pilot' });
    await setDoc(doc(db, 'users/admin'), { uid: 'admin', role: 'admin' });
    await setDoc(doc(db, 'zones/z1'), { name: 'Z1' });
    await setDoc(doc(db, 'flights/f1'), { uid: 'ana', name: 'F1' });
  });
});

test('zonele sunt publice la citire, dar le scrie doar adminul', async () => {
  expect((await assertSucceeds(getDocs(collection(visitor(), 'zones')))).size).toBe(1);
  await assertFails(setDoc(doc(visitor(), 'zones/z2'), { name: 'Z2' }));
  await assertFails(updateDoc(doc(as('ana'), 'zones/z1'), { name: 'X' }));
  await assertFails(deleteDoc(doc(as('ana'), 'zones/z1')));
  await assertSucceeds(addDoc(collection(as('admin'), 'zones'), { name: 'Z2' }));
  await assertSucceeds(updateDoc(doc(as('admin'), 'zones/z1'), { name: 'X' }));
  await assertSucceeds(deleteDoc(doc(as('admin'), 'zones/z1')));
});

test('un utilizator se inregistreaza doar ca pilot si nu isi schimba rolul', async () => {
  await assertFails(setDoc(doc(as('dan'), 'users/dan'), { uid: 'dan', role: 'admin' }));
  await assertFails(setDoc(doc(as('dan'), 'users/eva'), { uid: 'eva', role: 'pilot' }));
  await assertSucceeds(setDoc(doc(as('dan'), 'users/dan'), { uid: 'dan', role: 'pilot' }));
  await assertFails(updateDoc(doc(as('ana'), 'users/ana'), { role: 'admin' }));
  await assertSucceeds(updateDoc(doc(as('ana'), 'users/ana'), { displayName: 'Ana' }));
});

test('profilul este vizibil doar pentru proprietar si admin', async () => {
  await assertSucceeds(getDoc(doc(as('ana'), 'users/ana')));
  await assertSucceeds(getDoc(doc(as('admin'), 'users/ana')));
  await assertFails(getDoc(doc(as('dan'), 'users/ana')));
  await assertFails(getDoc(doc(visitor(), 'users/ana')));
});

test('un pilot isi gestioneaza doar zborurile proprii', async () => {
  const mine = (uid: string) => getDocs(query(collection(as(uid), 'flights'), where('uid', '==', uid)));
  expect((await assertSucceeds(mine('ana'))).size).toBe(1);
  expect((await assertSucceeds(mine('dan'))).size).toBe(0);
  await assertFails(getDocs(collection(as('dan'), 'flights')));
  await assertSucceeds(getDocs(collection(as('admin'), 'flights')));
  await assertFails(addDoc(collection(as('dan'), 'flights'), { uid: 'ana' }));
  await assertFails(addDoc(collection(visitor(), 'flights'), { uid: 'ana' }));
  await assertFails(updateDoc(doc(as('dan'), 'flights/f1'), { name: 'X' }));
  await assertFails(updateDoc(doc(as('ana'), 'flights/f1'), { uid: 'dan' }));
  await assertFails(deleteDoc(doc(as('dan'), 'flights/f1')));
  await assertSucceeds(updateDoc(doc(as('ana'), 'flights/f1'), { name: 'X' }));
  await assertSucceeds(deleteDoc(doc(as('ana'), 'flights/f1')));
});
