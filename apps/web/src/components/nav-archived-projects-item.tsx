import { useNavigate } from "@tanstack/react-router";
import { Archive } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import useGetProjects from "@/hooks/queries/project/use-get-projects";

export function NavArchivedProjectsItem({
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
  const archivedCount =
    projects?.filter((project) => project.archivedAt).length ?? 0;

  if (archivedCount === 0) return null;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        size="default"
        className="h-8 text-sm text-muted-foreground"
        onClick={() =>
          navigate({
            to: "/dashboard/workspace/$workspaceId/projects",
            params: { workspaceId },
            hash: "archived-projects",
          })
        }
      >
        <Archive aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">
          {t("navigation:projectList.archivedProjects", {
            total: archivedCount,
          })}
        </span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
