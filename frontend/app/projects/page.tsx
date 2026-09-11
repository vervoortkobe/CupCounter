"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Edit,
  Archive,
  Loader2,
  ClipboardList,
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

export default function ProjectsPage() {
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
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const data = await api.projects.list("active");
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

  const handleComplete = async (id: string) => {
    try {
      await api.projects.complete(id);
      toast({ title: "Succes", description: "Project afgerond" });
      fetchProjects();
    } catch (error) {
      toast({
        title: "Fout",
        description: "Kon project niet afronden",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.projects.delete(id);
      toast({ title: "Succes", description: "Project verwijderd" });
      setDeletingId(null);
      fetchProjects();
    } catch (error) {
      toast({
        title: "Fout",
        description: "Kon project niet verwijderen",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 pt-4 md:pt-20 text-slate-900">
      <NavBar active="active" />
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-slate-900">
              Actieve projecten
            </h1>
            <p className="text-sm text-slate-500">
              Beheer actieve projecten en hun componenten
            </p>
          </div>
          <Button
            onClick={() => setIsCreating(true)}
            style={{ backgroundColor: "#7EB346", color: "#FFFFFF" }}
            className="hover:bg-[#6ca03b]"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nieuw Project
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="h-8 w-8 animate-spin text-[#7EB346]" />
          </div>
        ) : projects.length === 0 ? (
          <Card className="border-slate-200 bg-white text-center p-8 shadow-sm">
            <CardContent className="flex flex-col items-center justify-center gap-2 pt-6">
              <ClipboardList className="h-12 w-12 text-[#7EB346] mb-1" />
              <h3 className="text-lg font-semibold text-slate-900">
                Geen actieve projecten
              </h3>
              <p className="text-sm text-slate-500">
                Maak een nieuw project aan om te starten.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-slate-200 bg-white overflow-hidden shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow className="border-slate-200">
                    <TableHead className="text-slate-600">Naam</TableHead>
                    <TableHead className="text-slate-600">
                      Aangemaakt op
                    </TableHead>
                    <TableHead className="text-slate-600 text-right">
                      Acties
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projects.map((project) => (
                    <TableRow
                      key={project.id}
                      className="border-slate-100 hover:bg-slate-50/50"
                    >
                      <TableCell className="font-medium text-slate-900">
                        {isEditing === project.id ? (
                          <div className="flex items-center gap-2">
                            <Input
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="bg-white border-slate-300 text-slate-900 h-8 max-w-xs"
                            />
                            <Button
                              size="sm"
                              onClick={() => handleUpdate(project.id)}
                              style={{
                                backgroundColor: "#7EB346",
                                color: "#FFFFFF",
                              }}
                            >
                              Opslaan
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setIsEditing(null)}
                            >
                              Annuleren
                            </Button>
                          </div>
                        ) : (
                          <Link
                            href={`/projects/${project.id}`}
                            className="hover:underline hover:text-[#7EB346]"
                          >
                            {project.name}
                          </Link>
                        )}
                      </TableCell>
                      <TableCell className="text-slate-500">
                        {project.created_at
                          ? format(
                              new Date(project.created_at),
                              "dd MMMM yyyy",
                              {
                                locale: nl,
                              },
                            )
                          : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setIsEditing(project.id);
                              setEditName(project.name);
                            }}
                            className="border-slate-200 hover:bg-slate-100 text-slate-700"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleComplete(project.id)}
                            className="border-slate-200 hover:bg-slate-100 text-green-600"
                            title="Afronden"
                          >
                            <Archive className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setDeletingId(project.id)}
                            style={{ backgroundColor: "#dc2626" }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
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
          <DialogContent className="bg-white border-slate-200 text-slate-900">
            <DialogHeader>
              <DialogTitle>Nieuw Project Aanmaken</DialogTitle>
              <DialogDescription className="text-slate-500">
                Voer de naam in van het nieuwe project.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Projectnaam</Label>
                <Input
                  id="name"
                  placeholder="Bijv. Zomerfestival 2026"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="bg-white border-slate-300 text-slate-900"
                  required
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreating(false)}
                  className="border-slate-300 text-slate-700"
                >
                  Annuleren
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  style={{ backgroundColor: "#7EB346", color: "#FFFFFF" }}
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Aanmaken"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
          <DialogContent className="bg-white border-slate-200 text-slate-900">
            <DialogHeader>
              <DialogTitle>Project Verwijderen</DialogTitle>
              <DialogDescription className="text-slate-500">
                Weet je zeker dat je dit project wilt verwijderen? Dit kan niet
                ongedaan worden gemaakt.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDeletingId(null)}
                className="border-slate-300 text-slate-700"
              >
                Annuleren
              </Button>
              <Button
                variant="destructive"
                onClick={() => deletingId && handleDelete(deletingId)}
                style={{ backgroundColor: "#dc2626" }}
              >
                Verwijderen
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
