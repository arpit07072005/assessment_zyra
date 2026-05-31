import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppContent } from "../App";
import type { ActionCenterData } from "../types";

// ── Mock data ─────────────────────────────────────────────────────────────────
const mockActionCenter: ActionCenterData = {
  student: {
    id: "stu_001",
    name: "Maya Patel",
    email: "maya.patel@school.edu",
    grade: 11,
    gpa: 3.2,
    counselorId: "csl_001",
    enrollmentStatus: "at_risk",
  },
  tasks: [
    {
      id: "tsk_001",
      studentId: "stu_001",
      title: "Submit FAFSA application",
      description: "Deadline is approaching.",
      status: "todo",
      priority: "urgent",
      dueDate: "2026-06-05",
      createdAt: "2026-05-13T14:00:00Z",
      updatedAt: "2026-05-13T14:00:00Z",
    },
    {
      id: "tsk_002",
      studentId: "stu_001",
      title: "Meet with math tutor",
      description: "Failing algebra.",
      status: "in_progress",
      priority: "high",
      dueDate: "2026-06-01",
      createdAt: "2026-05-21T09:00:00Z",
      updatedAt: "2026-05-30T16:30:00Z",
    },
  ],
  messages: [
    {
      id: "msg_001",
      studentId: "stu_001",
      from: "Mrs. Thompson (Math)",
      subject: "Maya missing assignments",
      preview: "Maya has not submitted the last three homework sets...",
      read: false,
      receivedAt: "2026-05-30T08:30:00Z",
    },
  ],
  unreadCount: 1,
  urgencyLevel: "urgent",
};

/** Render AppContent with a fresh QueryClient per test. */
function renderApp(fetchImpl?: ReturnType<typeof vi.fn>) {
  if (fetchImpl) {
    vi.stubGlobal("fetch", fetchImpl);
  }
  // Fresh client per test — no cache bleed
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 0 } },
  });
  return render(
    <QueryClientProvider client={qc}>
      <AppContent />
    </QueryClientProvider>
  );
}

function successFetch(data: ActionCenterData = mockActionCenter) {
  return vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(data),
  });
}

beforeEach(() => {
  vi.stubGlobal("fetch", successFetch());
});

describe("App — Action Center", () => {
  it("shows a loading spinner initially", () => {
    renderApp();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("renders student name after data loads", async () => {
    renderApp();
    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Maya Patel" })
      ).toBeInTheDocument()
    );
  });

  it("renders the urgency badge", async () => {
    renderApp();
    await waitFor(() =>
      expect(screen.getByLabelText("Urgency: Urgent")).toBeInTheDocument()
    );
  });

  it("renders task titles", async () => {
    renderApp();
    await waitFor(() =>
      expect(screen.getByText("Submit FAFSA application")).toBeInTheDocument()
    );
    expect(screen.getByText("Meet with math tutor")).toBeInTheDocument();
  });

  it("shows unread message count badge", async () => {
    renderApp();
    await waitFor(() =>
      expect(screen.getByLabelText("1 unread messages")).toBeInTheDocument()
    );
  });

  it("renders message subject", async () => {
    renderApp();
    await waitFor(() =>
      expect(screen.getByText("Maya missing assignments")).toBeInTheDocument()
    );
  });

  it("shows an error state when fetch fails", async () => {
    const errorFetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () =>
        Promise.resolve({ error: { message: "Student not found" } }),
    });
    renderApp(errorFetch);

    await waitFor(() =>
      expect(
        screen.getByText("Failed to load action center")
      ).toBeInTheDocument()
    );
    expect(screen.getByText("Student not found")).toBeInTheDocument();
  });

  it("switches student when nav button is clicked", async () => {
    const user = userEvent.setup();

    const jordanData: ActionCenterData = {
      student: {
        id: "stu_002",
        name: "Jordan Lee",
        email: "jordan.lee@school.edu",
        grade: 12,
        gpa: 3.8,
        counselorId: "csl_001",
        enrollmentStatus: "active",
      },
      tasks: [],
      messages: [],
      unreadCount: 0,
      urgencyLevel: "normal",
    };

    // First call → Maya, second call → Jordan
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockActionCenter),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(jordanData),
      });

    renderApp(fetchMock);

    // Wait for Maya to load
    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Maya Patel" })
      ).toBeInTheDocument()
    );

    // Switch to Jordan
    await user.click(screen.getByRole("button", { name: "Jordan Lee" }));

    // Profile heading should update
    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Jordan Lee" })
      ).toBeInTheDocument()
    );
  });
});
