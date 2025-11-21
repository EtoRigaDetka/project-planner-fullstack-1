"use client";

import React, { useState } from "react";
import { ProjectList, ProjectForm } from "@/components/projects";
import { useRouter } from "next/navigation";

// Define the Project type (matching the API response)
interface Project {
  id: string;
  name: string;
  description?: string;
  status: "active" | "completed" | "archived";
  priority: "low" | "medium" | "high" | "urgent";
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export default function Page() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectListKey, setProjectListKey] = useState(0);
  const router = useRouter();

  const handleCreateProject = () => {
    setEditingProject(null);
    setIsFormOpen(true);
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setIsFormOpen(true);
  };

  const handleDeleteProject = (project: Project) => {
    // The deletion is handled in the ProjectList component
    // This is just a callback for any additional actions
  };

  const handleProjectClick = (project: Project) => {
    // Navigate to project detail page (to be implemented later)
    router.push(`/projects/${project.id}`);
  };

  const handleFormSuccess = () => {
    // Refresh the project list
    setProjectListKey(prev => prev + 1);
  };

  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        <ProjectList
          key={projectListKey} // Force re-render when projects change
          onCreateProject={handleCreateProject}
          onEditProject={handleEditProject}
          onDeleteProject={handleDeleteProject}
          onProjectClick={handleProjectClick}
        />
      </div>

      <ProjectForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        project={editingProject}
        onSuccess={handleFormSuccess}
      />
    </div>
  );
}