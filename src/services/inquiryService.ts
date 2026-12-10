import { collection, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export async function subscribeNewsletter(email: string): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'newsletterSubscribers'), {
      email: email.trim().toLowerCase(),
      subscribedAt: new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'newsletterSubscribers');
    throw error;
  }
}

export interface ContactInquiryInput {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export async function submitContactInquiry(inquiry: ContactInquiryInput): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'contactInquiries'), {
      name: inquiry.name.trim(),
      email: inquiry.email.trim(),
      phone: (inquiry.phone || '').trim(),
      subject: inquiry.subject.trim(),
      message: inquiry.message.trim(),
      status: 'new',
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'contactInquiries');
    throw error;
  }
}
