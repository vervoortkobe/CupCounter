"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Trash2, Edit, Archive, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectValue,
  SelectItem,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "@/lib/use-toast";
import {
  api,
  type Project,
  type Laadbon,
  type Retourbon,
  type Wasrapport,
  type WasrapportWithGroups,
} from "@/lib/api";
import { format } from "date-fns";
import { nl } from "date-fns/locale";

export default function ProjectDetailPage() {
  const router = useRouter();
  const { id: projectId = "" } = router.query;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "load-notes" | "return-notes" | "wash-reports"
  >("load-notes");
  const [isCreatingLaadbon, setIsCreatingLaadbon] = useState(false);
  const [isCreatingRetourbon, setIsCreatingRetourbon] = useState(false);
  const [isCreatingWasrapport, setIsCreatingWasrapport] = useState(false);
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [editProjectName, setEditProjectName] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (id) fetchProject();
  }, [id]);

  const fetchProject = async () => {
    setLoading(true);
    try {
      const data = await api.projects.get(Number(id!));
      setProject(data);
    } catch (error) {
      toast({
        title: "Fout",
        description: "Project kon niet geladen worden",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLaadbon = async () => {
    // Open dialog to create load note
    setIsCreatingLaadbon(true);
  };

  const handleCreateRetourbon = async () => {
    setIsCreatingRetourbon(true);
  };

  const handleCreateWasrapport = async () => {
    setIsCreatingWasrapport(true);
  };

  const handleUpdateProject = async () => {
    if (!editProjectName.trim()) return;
    try {
      await api.projects.update(Number(id!), { name: editProjectName.trim() });
      toast({ title: "Succes", description: "Project bijgewerkt" });
      setIsEditingProject(false);
      fetchProject();
    } catch (error) {
      toast({
        title: "Fout",
        description:
          error instanceof Error ? error.message : "Kon project niet bijwerken",
        variant: "destructive",
      });
    }
  };

  const handleDeleteProject = async () => {
    if (!project) return;
    setDeletingId(project.id);
    try {
      await api.projects.delete(project.id);
      toast({ title: "Succes", description: "Project verwijderd" });
      router.push("/");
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

  if (!project || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Project laden...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card px-4 py-4 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold">CupCounter</h1>
          <nav className="flex items-center gap-2">
            <Link
              href="/"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Terug naar projecten
            </Link>
            <Button variant="ghost" size="sm">
              <Edit className="h-4 w-4 mr-2" /> Wijzigen
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1 p-4 max-w-7xl mx-auto w-full">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold">{project.name}</h2>
            <p className="text-sm text-muted-foreground">
              {format(new Date(project.created_at), "dd-MM-yyyy", {
                locale: nl,
              })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                project.status === "active"
                  ? "bg-green-100 text-green-800"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              {project.status === "active" ? "Actief" : "Afgerond"}
            </span>
            {project.status === "active" && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => api.projects.complete(Number(id!))}
              >
                <Archive className="h-4 w-4" />
              </Button>
            )}
            {project.status === "completed" && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => api.projects.reopen(Number(id!))}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Project edit dialog */}
        <Dialog open={isEditingProject} onOpenChange={setIsEditingProject}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Project hernoemen</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateProject} className="py-4">
              <DialogContent className="py-4">
                <Input
                  value={editProjectName}
                  onChange={(e) => setEditProjectName(e.target.value)}
                  placeholder="Projectnaam"
                  autoFocus
                />
              </DialogContent>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditingProject(false)}
                >
                  Annuleren
                </Button>
                <Button type="submit" disabled={!editProjectName.trim()}>
                  Opslaan
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete project confirmation */}
        <Dialog open={!!deletingId} onOpenChange={() => {}}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Project verwijderen</DialogTitle>
            </DialogHeader>
            <DialogDescription>
              Weet je zeker dat je project "{project.name}" wilt verwijderen?
              Dit kan alleen als er geen componenten meer in staan.
            </DialogDescription>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeletingId(null)}
              >
                Annuleren
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleDeleteProject()}
              >
                Verwijderen
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Tabs for different component types */}
        <Tabs defaultValue="load-notes" onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="load-notes">Laadbonnen</TabsTrigger>
            <TabsTrigger value="return-notes">Retourbonnen</TabsTrigger>
            <TabsTrigger value="wash-reports">Wasrapporten</TabsTrigger>
          </TabsList>

          <TabsContent value="load-notes">
            <Card>
              <CardHeader>
                <CardTitle>Laadbonnen voor {project.name}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : project.load_notes?.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <Archive className="h-12 w-12 mx-auto mb-4" />
                    <p>Er zijn nog geen laadbonnen aangemaakt.</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Datum</TableHead>
                        <TableHead>Voorbereid door</TableHead>
                        <TableHead>Palletten</TableHead>
                        <TableHead>Boxen</TableHead>
                        <TableHead>Transport</TableHead>
                        <TableHead className="text-right">Acties</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {project.load_notes?.map((laadbon) => (
                        <TableRow key={laadbon.id}>
                          <TableCell>
                            {format(new Date(laadbon.date), "dd-MM-yyyy", {
                              locale: nl,
                            })}
                          </TableCell>
                          <TableCell>{laadbon.prepared_by || "-"}</TableCell>
                          <TableCell>{laadbon.total_pallets}</TableCell>
                          <TableCell>{laadbon.total_boxes}</TableCell>
                          <TableCell>{laadbon.transport_by || "-"}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                toast({
                                  title: "Info",
                                  description: "Opening laadbon...",
                                })
                              }
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            {activeTab === "load-notes" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  router.push(
                                    `/projects/${project.id}/load-notes/${laadbon.id}`,
                                  )
                                }
                              >
                                Openen
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}

                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleCreateLaadbon}
                  className="mt-4 flex items-center justify-center"
                >
                  <Plus className="h-4 w-4" /> Nieuw
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="return-notes">
            <Card>
              <CardHeader>
                <CardTitle>Retourbonnen voor {project.name}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : project.return_notes?.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <Archive className="h-12 w-12 mx-auto mb-4" />
                    <p>Er zijn nog geen retourbonnen aangemaakt.</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Datum</TableHead>
                        <TableHead>Geteld door</TableHead>
                        <TableHead>Palletten</TableHead>
                        <TableHead>Boxen</TableHead>
                        <TableHead className="text-right">Acties</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {project.return_notes?.map((retourbon) => (
                        <TableRow key={retourbon.id}>
                          <TableCell>
                            {format(new Date(retourbon.date), "dd-MM-yyyy", {
                              locale: nl,
                            })}
                          </TableCell>
                          <TableCell>{retourbon.counted_by || "-"}</TableCell>
                          <TableCell>{retourbon.total_pallets}</TableCell>
                          <TableCell>{retourbon.total_boxes}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                toast({
                                  title: "Info",
                                  description: "Opening retourbon...",
                                })
                              }
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            {activeTab === "return-notes" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  router.push(
                                    `/projects/${project.id}/return-notes/${retourbon.id}`,
                                  )
                                }
                              >
                                Openen
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}

                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleCreateRetourbon}
                  className="mt-4 flex items-center justify-center"
                >
                  <Plus className="h-4 w-4" /> Nieuw
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="wash-reports">
            <Card>
              <CardHeader>
                <CardTitle>Wasrapporten voor {project.name}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : project.wash_reports?.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <Archive className="h-12 w-12 mx-auto mb-4" />
                    <p>Er zijn nog geen wasrapporten aangemaakt.</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Datum</TableHead>
                        <TableHead>Geteld door</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Acties</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {project.wash_reports?.map((wasrapport) => (
                        <TableRow key={wasrapport.id}>
                          <TableCell>
                            {format(new Date(wasrapport.date), "dd-MM-yyyy", {
                              locale: nl,
                            })}
                          </TableCell>
                          <TableCell>{wasrapport.counted_by || "-"}</TableCell>
                          <TableCell>
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                wasrapport.status === "concept"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-green-100 text-green-800"
                              }`}
                            >
                              {wasrapport.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                toast({
                                  title: "Info",
                                  description: "Opening wasrapport...",
                                })
                              }
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            {activeTab === "wash-reports" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  router.push(
                                    `/projects/${project.id}/wash-reports/${wasrapport.id}`,
                                  )
                                }
                              >
                                Openen
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}

                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleCreateWasrapport}
                  className="mt-4 flex items-center justify-center"
                >
                  <Plus className="h-4 w-4" /> Nieuw
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
