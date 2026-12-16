import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";
import { ArchivedProjectsSection } from "./archived-projects-section";

const m = vi.hoisted(() => ({
  projects: [] as Array<{
    id: string;
    name: string;
    icon: string;
    archivedAt: string | null;
  }>,
  canUpdate: true,
  unarchive: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => m.navigate,
}));
vi.mock("@/hooks/queries/project/use-get-projects", () => ({
  default: () => ({ data: m.projects }),
}));
vi.mock("@/hooks/mutations/project/use-unarchive-project", () => ({
  default: () => ({
    mutate: m.unarchive,
    isPending: false,
    variables: undefined,
  }),
}));
vi.mock("@/hooks/use-workspace-permission", () => ({
  useWorkspacePermission: () => ({ canUpdateProjects: () => m.canUpdate }),
}));
vi.mock("@/lib/format", () => ({
  formatDateMedium: () => "Nov 1, 2026",
}));
vi.mock("@/lib/toast", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const openSection = () =>
  fireEvent.click(
    screen.getByRole("button", { name: "workspace:projects.archived.title" }),
  );

describe("ArchivedProjectsSection", () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    m.canUpdate = true;
    m.projects = [
      { id: "p1", name: "Active", icon: "Layout", archivedAt: null },
      {
        id: "p2",
        name: "Finished",
        icon: "Layout",
        archivedAt: "2026-11-01T00:00:00.000Z",
      },
    ];
    Object.defineProperty(Element.prototype, "getAnimations", {
      configurable: true,
      value: () => [],
    });
  });

  it("renders nothing when no project is archived", () => {
    m.projects = [m.projects[0]];
    const { container } = render(<ArchivedProjectsSection workspaceId="w1" />);

    expect(container).toBeEmptyDOMElement();
  });

  it("lists only archived projects and unarchives one", async () => {
    render(<ArchivedProjectsSection workspaceId="w1" />);
    openSection();

    expect(await screen.findByText("Finished")).toBeInTheDocument();
    expect(screen.queryByText("Active")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "workspace:projects.archived.unarchive",
      }),
    );

    expect(m.unarchive).toHaveBeenCalledWith({ id: "p2" }, expect.any(Object));
  });

  it("hides the unarchive action without update permission", async () => {
    m.canUpdate = false;
    render(<ArchivedProjectsSection workspaceId="w1" />);
    openSection();

    expect(await screen.findByText("Finished")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", {
        name: "workspace:projects.archived.unarchive",
      }),
    ).not.toBeInTheDocument();
  });
});
