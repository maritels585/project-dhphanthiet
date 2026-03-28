export interface GradeRecord {
  index: number;
  className: string;
  subject: string;
  credits: number;
  attendance: string; // CC - Chuyên cần
  midterm: string; // GK - Giữa kỳ
  finalL1: string; // Thi CK lần 1
  finalL2: string; // Thi CK lần 2
  average10: string; // Điểm hệ 10
  letterGrade: string; // Điểm chữ (A, B, C, D, F)
  average4: string; // Điểm hệ 4
  formula: string; // Công thức tính
}

export interface SemesterData {
  semester: string;
  grades: GradeRecord[];
  summary: string;
}

export interface GradesResponse {
  success: boolean;
  data?: SemesterData[];
  studentName?: string;
  error?: string;
}
