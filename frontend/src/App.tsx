import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { useActionCenter } from "./hooks/useActionCenter";
import { StudentProfile } from "./components/StudentProfile";
import { TaskList } from "./components/TaskList";
import { MessageBadge } from "./components/MessageBadge";
import "./App.css";

const STUDENTS = [
  { id: "stu_001", label: "Maya Patel" },
  { id: "stu_002", label: "Jordan Lee" },
  { id: "stu_003", label: "Carlos Rivera" },
];

function RingSpinner({ size = 48 }: { size?: number }) {
  const r = (size / 2) - 4;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" strokeWidth="3"
        stroke="rgba(255,255,255,0.06)"
      />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" strokeWidth="3"
        stroke="#7c5cfc"
        strokeLinecap="round"
        strokeDasharray={`${circ * 0.35} ${circ * 0.65}`}
        style={{ filter: "drop-shadow(0 0 6px #7c5cfc)" }}
      />
    </svg>
  );
}

function PageLoader({ name }: { name: string }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="page-loader__grid" aria-hidden="true" />
      <div className="page-loader__content">
        <div className="page-loader__glow" aria-hidden="true" />
        <div className="page-loader__ring">
          <RingSpinner size={72} />
        </div>
        <p className="page-loader__name">{name}</p>
        <p className="page-loader__label">Loading profile…</p>
        <div className="page-loader__dots" aria-hidden="true">
          <span /><span /><span />
        </div>
      </div>
    </div>
  );
}

function ErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="error-card" role="alert">
      <div className="error-card__icon" aria-hidden="true">⚠</div>
      <p className="error-card__title">Failed to load action center</p>
      <p className="error-card__message">{message}</p>
      <button type="button" className="error-card__retry" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

function ActionCenter({ studentId, studentName }: { studentId: string; studentName: string }) {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error, isFetching } = useActionCenter(studentId);

  if (isLoading) {
    return <PageLoader name={studentName} />;
  }

  if (isError) {
    return (
      <ErrorCard
        message={error.message}
        onRetry={() =>
          void queryClient.invalidateQueries({ queryKey: ["actionCenter", studentId] })
        }
      />
    );
  }

  if (!data) return null;

  return (
    <div className="action-center">
      {isFetching && (
        <div className="refetch-indicator" aria-live="polite" aria-label="Refreshing data">
          Refreshing…
        </div>
      )}
      <StudentProfile
        student={data.student}
        urgencyLevel={data.urgencyLevel}
        unreadCount={data.unreadCount}
      />
      <div className="action-center__columns">
        <TaskList tasks={data.tasks} studentId={studentId} />
        <MessageBadge messages={data.messages} unreadCount={data.unreadCount} />
      </div>
    </div>
  );
}

export function AppContent() {
  const [selectedId, setSelectedId]       = useState(STUDENTS[0]!.id);
  const [transitioning, setTransitioning] = useState(false);
  const [displayId, setDisplayId]         = useState(STUDENTS[0]!.id);

  const selectedStudent = STUDENTS.find((s) => s.id === selectedId)!;
  const displayStudent  = STUDENTS.find((s) => s.id === displayId)!;

  function handleSelect(id: string) {
    if (id === selectedId) return;
    setSelectedId(id);
    setTransitioning(true);
  }

  useEffect(() => {
    if (!transitioning) return;
    const timer = setTimeout(() => {
      setDisplayId(selectedId);
      setTransitioning(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [transitioning, selectedId]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__logo">
          <div className="app-header__logo-mark" aria-hidden="true">Z</div>
          <div>
            <div className="app-header__title">Zyra</div>
            <div className="app-header__subtitle">COUNSELOR DASHBOARD</div>
          </div>
        </div>
        <div className="app-header__divider" aria-hidden="true" />
        <nav className="student-nav" aria-label="Select student">
          {STUDENTS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`student-nav__btn${selectedId === s.id ? " student-nav__btn--active" : ""}`}
              onClick={() => handleSelect(s.id)}
              aria-pressed={selectedId === s.id}
            >
              {s.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="app-main">
        {transitioning
          ? <PageLoader name={selectedStudent.label} />
          : <ActionCenter studentId={displayId} studentName={displayStudent.label} />
        }
      </main>
    </div>
  );
}

function App() {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
