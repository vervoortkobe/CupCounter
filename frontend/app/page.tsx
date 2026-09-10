"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Plus,
  Trash2,
  Edit,
  Archive,
  Loader2,
  AlertCircle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "@/lib/use-toast";
import { api } from "@/lib/api";
import type {
  Project,
  CreateProjectInput,
  UpdateProjectInput,
} from "@/lib/types";
import { format } from "date-fns";
import { nl } from "date-fns/locale";

export default function ProjectsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const status = searchParams.get("status") || "active";
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [newProjectName, setNewProjectName] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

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
    try {
      await api.projects.create({ name: newProjectName.trim() });
      toast({ title: "Succes", description: "Project aangemaakt" });
      setNewProjectName("");
      fetchProjects();
    } catch (error) {
      toast({
        title: "Fout",
        description:
          error instanceof Error ? error.message : "Kon project niet aanmaken",
        variant: "destructive",
      });
    }
  };

  const handleUpdate = async (id: number) => {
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

  const handleDelete = async (id: number) => {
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

  const handleComplete = async (id: number) => {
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

  const handleReopen = async (id: number) => {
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
    const hasLaadbons = project.load_notes && project.load_notes.length > 0;
    const hasRetourbons =
      project.return_notes && project.return_notes.length > 0;
    const hasWasrapports =
      project.wash_reports && project.wash_reports.length > 0;
    const hasPhotos = project.photos && project.photos.length > 0;
    return !hasLaadbons && !hasRetourbons && !hasWasrapports && !hasPhotos;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card px-4 py-4 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold">CupCounter</h1>
          <nav className="flex items-center gap-2">
            <Link
              href="/?status=active"
              className={cn(
                "px-3 py-2 rounded-md text-sm font-medium transition-colors",
                status === "active"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent",
              )}
            >
              Projecten
            </Link>
            <Link
              href="/?status=completed"
              className={cn(
                "px-3 py-2 rounded-md text-sm font-medium transition-colors",
                status === "completed"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent",
              )}
            >
              Historiek
            </Link>
            <Link
              href="/cup-types"
              className="px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:bg-accent transition-colors"
            >
              Bekertypes
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 p-4 max-w-7xl mx-auto w-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">
            {status === "active" ? "Actieve projecten" : "Afgeronde projecten"}
          </h2>
          {status === "active" && (
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="h-4 w-4 mr-2" /> Nieuw project
            </Button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : projects.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Archive className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {status === "active"
                  ? "Geen actieve projecten. Maak een nieuw project aan."
                  : "Geen afgeronde projecten."}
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
                            "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
                            project.status === "active" &&
                              "bg-green-100 text-green-800",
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
                          <Link
                            href={`/projects/${project.id}`}
                            className="text-primary hover:underline text-sm"
                          >
                            Openen
                          </Link>
                          {status === "active" && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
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
            <form onSubmit={handleCreate}>
              <DialogContent className="py-4">
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Projectnaam</Label>
                    <Input
                      id="name"
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      placeholder="Bijv. Project Alpha"
                      autoFocus
                    />
                  </div>
                </div>
              </DialogContent>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreating(false)}
                >
                  Annuleren
                </Button>
                <Button type="submit" disabled={!newProjectName.trim()}>
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    " "
                  )}{" "}
                  {isCreating ? "Aanmaken..." : "Aanmaken"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
