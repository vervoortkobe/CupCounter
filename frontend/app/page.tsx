"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Plus,
  Trash2,
  Edit,
  Archive,
  ClipboardList,
  Loader2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "@/lib/use-toast";
import { api } from "@/lib/api";
import type { Project } from "@/lib/types";
import { NavBar } from "@/components/ui/navbar";
import { format } from "date-fns";
import { nl } from "date-fns/locale";

function ProjectsContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status") || "active";
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [newProjectName, setNewProjectName] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchProjects();
  }, [status]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const data = await api.projects.list(status);
      setProjects(data);
    } catch (error) {
      toast({
        title: "Fout",
        description: "Kon projecten niet laden",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    setSaving(true);
    try {
      await api.projects.create({ name: newProjectName.trim() });
      toast({ title: "Succes", description: "Project aangemaakt" });
      setNewProjectName("");
      setIsCreating(false);
      fetchProjects();
    } catch (error) {
      toast({
        title: "Fout",
        description:
          error instanceof Error ? error.message : "Kon project niet aanmaken",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) return;
    try {
      await api.projects.update(id, { name: editName.trim() });
      toast({ title: "Succes", description: "Project bijgewerkt" });
      setIsEditing(null);
      fetchProjects();
    } catch (error) {
      toast({
        title: "Fout",
        description:
          error instanceof Error ? error.message : "Kon project niet bijwerken",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await api.projects.delete(id);
      toast({ title: "Succes", description: "Project verwijderd" });
      fetchProjects();
    } catch (error) {
      toast({
        title: "Fout",
        description:
          error instanceof Error
            ? error.message
            : "Kon project niet verwijderen",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await api.projects.complete(id);
      toast({ title: "Succes", description: "Project afgerond" });
      fetchProjects();
    } catch (error) {
      toast({
        title: "Fout",
        description:
          error instanceof Error ? error.message : "Kon project niet afronden",
        variant: "destructive",
      });
    }
  };

  const handleReopen = async (id: string) => {
    try {
      await api.projects.reopen(id);
      toast({ title: "Succes", description: "Project heropend" });
      fetchProjects();
    } catch (error) {
      toast({
        title: "Fout",
        description:
          error instanceof Error ? error.message : "Kon project niet heropenen",
        variant: "destructive",
      });
    }
  };

  const canDelete = (project: Project) => {
    const hasLoadNotes = project.load_notes && project.load_notes.length > 0;
    const hasReturnNotes =
      project.return_notes && project.return_notes.length > 0;
    const hasWashReports =
      project.wash_reports && project.wash_reports.length > 0;
    const hasPhotos = project.photos && project.photos.length > 0;
    return !hasLoadNotes && !hasReturnNotes && !hasWashReports && !hasPhotos;
  };

  return (
    <div className="min-h-screen bg-background">
      <NavBar active={status === "completed" ? "completed" : "active"} />

      <main className="mx-auto w-full max-w-7xl flex-1 p-4 pb-28 pt-4 md:pb-10 md:pt-24">
        <div className="mb-6 flex min-h-[40px] items-center justify-between">
          <h2 className="text-xl font-semibold">
            {status === "active" ? "Actieve projecten" : "Afgeronde projecten"}
          </h2>
          {status === "active" ? (
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="mr-2 h-4 w-4" /> Nieuw project
            </Button>
          ) : (
            <Button className="invisible" aria-hidden="true" tabIndex={-1}>
              <Plus className="mr-2 h-4 w-4" /> Nieuw project
            </Button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : projects.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
              {status === "active" ? (
                <ClipboardList className="mb-2 h-12 w-12 text-primary" />
              ) : (
                <Archive className="mb-2 h-12 w-12 text-primary" />
              )}
              <p className="text-base font-semibold text-foreground">
                {status === "active"
                  ? "Geen actieve projecten"
                  : "Nog geen afgeronde projecten"}
              </p>
              <p className="text-sm text-muted-foreground">
                {status === "active"
                  ? "Maak een nieuw project aan om te beginnen."
                  : "Rond een actief project af om het hier terug te vinden."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Naam</TableHead>
                    <TableHead className="hidden md:table-cell">
                      Status
                    </TableHead>
                    <TableHead className="hidden lg:table-cell">
                      Laadbonnen
                    </TableHead>
                    <TableHead className="hidden lg:table-cell">
                      Retourbonnen
                    </TableHead>
                    <TableHead className="hidden lg:table-cell">
                      Wasrapporten
                    </TableHead>
                    <TableHead className="hidden lg:table-cell">
                      Aangemaakt
                    </TableHead>
                    <TableHead className="w-48">Acties</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projects.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell className="font-medium">
                        {isEditing === project.id ? (
                          <Input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            onKeyDown={(e) =>
                              e.key === "Enter" && handleUpdate(project.id)
                            }
                            onBlur={() => handleUpdate(project.id)}
                            autoFocus
                            className="w-[200px]"
                          />
                        ) : (
                          <Link
                            href={`/projects/${project.id}`}
                            className="hover:underline"
                          >
                            {project.name}
                          </Link>
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium",
                            project.status === "active" &&
                              "bg-primary/15 text-primary",
                            project.status === "completed" &&
                              "bg-gray-100 text-gray-800",
                          )}
                        >
                          {project.status === "active" ? "Actief" : "Afgerond"}
                        </span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        {project.load_notes?.length || 0}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        {project.return_notes?.length || 0}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        {project.wash_reports?.length || 0}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        {format(new Date(project.created_at), "dd-MM-yyyy", {
                          locale: nl,
                        })}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {status === "active" && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Hernoem ${project.name}`}
                                onClick={() => {
                                  setIsEditing(project.id);
                                  setEditName(project.name);
                                }}
                                disabled={deletingId === project.id}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              {canDelete(project) ? (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Verwijder ${project.name}`}
                                  onClick={() => handleDelete(project.id)}
                                  disabled={deletingId === project.id}
                                >
                                  {deletingId === project.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  )}
                                </Button>
                              ) : (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Rond ${project.name} af`}
                                  onClick={() => handleComplete(project.id)}
                                  disabled={deletingId === project.id}
                                >
                                  <Archive className="h-4 w-4" />
                                </Button>
                              )}
                            </>
                          )}
                          {status === "completed" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Heropen ${project.name}`}
                              onClick={() => handleReopen(project.id)}
                              disabled={deletingId === project.id}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nieuw project</DialogTitle>
              <DialogDescription>
                Voer de naam in voor het nieuwe project
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="grid gap-6 py-2">
              <div className="grid gap-2">
                <Label htmlFor="name">Projectnaam</Label>
                <Input
                  id="name"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Pukkelpop 2026"
                  autoFocus
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="cancel"
                  onClick={() => setIsCreating(false)}
                >
                  Annuleren
                </Button>
                <Button
                  type="submit"
                  disabled={!newProjectName.trim() || saving}
                >
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Aanmaken
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <ProjectsContent />
    </Suspense>
  );
}
