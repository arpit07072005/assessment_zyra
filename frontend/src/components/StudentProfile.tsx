import type { Student, UrgencyLevel } from "../types";
import { UrgencyBadge } from "./UrgencyBadge";

interface Props {
  student: Student;
  urgencyLevel: UrgencyLevel;
  unreadCount: number;
}

const enrollmentLabel: Record<string, string> = {
  active:   "Active",
  at_risk:  "At Risk",
  inactive: "Inactive",
};

export function StudentProfile({ student, urgencyLevel, unreadCount }: Props) {
  const initials = student.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <section className="card student-profile" aria-labelledby="profile-heading">
      <div className="student-profile__avatar" aria-hidden="true">
        {initials}
      </div>

      <div className="student-profile__info">
        <h1 id="profile-heading" className="student-profile__name">
          {student.name}
        </h1>
        <p className="student-profile__email">{student.email}</p>

        <dl className="student-profile__stats">
          <div className="student-profile__stat">
            <dt>Grade</dt>
            <dd>{student.grade}</dd>
          </div>
          <div className="student-profile__stat">
            <dt>GPA</dt>
            <dd>{student.gpa.toFixed(1)}</dd>
          </div>
          <div className="student-profile__stat">
            <dt>Status</dt>
            <dd>
              <span className={`enrollment-badge enrollment-badge--${student.enrollmentStatus}`}>
                {enrollmentLabel[student.enrollmentStatus] ?? student.enrollmentStatus}
              </span>
            </dd>
          </div>
          <div className="student-profile__stat">
            <dt>Unread</dt>
            <dd>{unreadCount} message{unreadCount !== 1 ? "s" : ""}</dd>
          </div>
        </dl>
      </div>

      <div className="student-profile__urgency">
        <UrgencyBadge level={urgencyLevel} />
      </div>
    </section>
  );
}
