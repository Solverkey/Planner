import { useNavigate } from "@tanstack/react-router";
import { ArchiveRestore, ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import icons from "@/constants/project-icons";
import useUnarchiveProject from "@/hooks/mutations/project/use-unarchive-project";
import useGetProjects from "@/hooks/queries/project/use-get-projects";
import { useWorkspacePermission } from "@/hooks/use-workspace-permission";
import { formatDateMedium } from "@/lib/format";
import { toast } from "@/lib/toast";

const SECTION_ID = "archived-projects";

export function ArchivedProjectsSection({
  workspaceId,
}: {
  workspaceId: string;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: projects } = useGetProjects({
    workspaceId,
    includeArchived: true,
  });
  const {
    mutate: unarchiveProject,
    isPending,
    variables,
  } = useUnarchiveProject();
  const { canUpdateProjects } = useWorkspacePermission();
  const canUnarchive = canUpdateProjects();

  const archivedProjects =
    projects?.filter((project) => project.archivedAt) ?? [];
  const hasArchived = archivedProjects.length > 0;
  const sectionRef = useRef<HTMLDivElement>(null);

  // The list loads after navigation, too late for the router's own hash
  // scroll when the sidebar's archived entry links here.
  useEffect(() => {
    if (hasArchived && window.location.hash === `#${SECTION_ID}`) {
      sectionRef.current?.scrollIntoView({ block: "start" });
    }
  }, [hasArchived]);

  if (!hasArchived) return null;

  const handleUnarchive = (id: string) => {
    unarchiveProject(
      { id },
      {
        onSuccess: () =>
          toast.success(t("workspace:projects.archived.unarchivedToast"), {
            icon: ArchiveRestore,
          }),
        onError: () =>
          toast.error(t("workspace:projects.archived.unarchiveError")),
      },
    );
  };

  return (
    // Opened by default: the sidebar's archived entry lands here.
    <Collapsible
      ref={sectionRef}
      id={SECTION_ID}
      defaultOpen
      className="scroll-mt-4 border-t px-4 py-3"
    >
      <CollapsibleTrigger className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground data-panel-open:[&_svg]:rotate-90">
        <ChevronRight className="size-3.5 transition-transform duration-200" />
        {t("workspace:projects.archived.title", {
          total: archivedProjects.length,
        })}
      </CollapsibleTrigger>
      <CollapsiblePanel>
        <ul className="mt-2 flex flex-col">
          {archivedProjects.map((project) => {
            const ProjectIcon =
              icons[project.icon as keyof typeof icons] || icons.Layout;
            const isRestoring = isPending && variables?.id === project.id;

            return (
              <li
                key={project.id}
                className="flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-muted/50"
              >
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-3 text-left text-sm"
                  onClick={() =>
                    navigate({
                      to: "/dashboard/workspace/$workspaceId/project/$projectId/board",
                      params: { workspaceId, projectId: project.id },
                    })
                  }
                >
                  <ProjectIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                  <span className="truncate">{project.name}</span>
                  {project.archivedAt ? (
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {t("workspace:projects.archived.archivedOn", {
                        date: formatDateMedium(project.archivedAt),
                      })}
                    </span>
                  ) : null}
                </button>
                {canUnarchive ? (
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={isRestoring}
                    onClick={() => handleUnarchive(project.id)}
                  >
                    <ArchiveRestore />
                    {t("workspace:projects.archived.unarchive")}
                  </Button>
                ) : null}
              </li>
            );
          })}
        </ul>
      </CollapsiblePanel>
    </Collapsible>
  );
}
