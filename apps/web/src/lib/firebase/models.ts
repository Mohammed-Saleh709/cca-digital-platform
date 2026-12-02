import type { Timestamp } from "firebase/firestore";

export type FirestoreDate = Date | Timestamp;

export interface Department {
  id: string;
  nameAr: string;
  code: string;
  type: "diploma" | "bachelor";
}

export interface Course {
  id: string;
  nameAr: string;
  code: string;
  creditHours: number;
  departmentId: string;
}

export interface Book {
  id: string;
  title: string;
  author?: string;
  departmentId?: string;
  fileUrl?: string;
  createdAt?: FirestoreDate;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: string;
  createdAt?: FirestoreDate;
}

export interface ExamQuestion {
  id: string;
  courseId: string;
  questionText: string;
  options: string[];
  correctAnswer: number;
}

export interface UserProfile {
  fullName: string;
  role: string;
}

export interface SiteSettings {
  siteName: string;
  siteDesc: string;
  heroTitle: string;
  heroDesc: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}
