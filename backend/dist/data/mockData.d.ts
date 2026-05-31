export declare const students: {
    id: string;
    name: string;
    email: string;
    grade: number;
    gpa: number;
    counselorId: string;
    enrollmentStatus: string;
}[];
export declare const tasks: {
    id: string;
    studentId: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    dueDate: string;
    createdAt: string;
    updatedAt: string;
}[];
export declare const messages: {
    id: string;
    studentId: string;
    from: string;
    subject: string;
    preview: string;
    read: boolean;
    receivedAt: string;
}[];
