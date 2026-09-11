"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Trash2, Edit, Archive, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "@/lib/use-toast";
import { api } from "@/lib/api";
import type { Project, Laadbon, Retourbon, Wasrapport } from "@/lib/types";
import { NavBar } from "@/components/ui/navbar";
import { format } from "date-fns";
import { nl } from "date-fns/locale";

type TabValue = "load-notes" | "return-notes" | "wash-reports";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Array.isArray(params.id) ? params.id[0] : (params.id as string);
  const projectId = id;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabValue>("load-notes");
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [editProjectName, setEditProjectName] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [acting, setActing] = useState(false);

  const [isCreatingLaadbon, setIsCreatingLaadbon] = useState(false);
  const [isCreatingRetourbon, setIsCreatingRetourbon] = useState(false);
  const [isCreatingWasrapport, setIsCreatingWasrapport] = useState(false);
  const [saving, setSaving] = useState(false);

  const [laadbonDate, setLaadbonDate] = useState("");
  const [laadbonPreparedBy, setLaadbonPreparedBy] = useState("");
  const [laadbonPallets, setLaadbonPallets] = useState(0);
  const [laadbonBoxes, setLaadbonBoxes] = useState(0);
  const [laadbonTransport, setLaadbonTransport] = useState("");
  const [laadbonCupType, setLaadbonCupType] = useState("");
  const [laadbonCupsPerBox, setLaadbonCupsPerBox] = useState(0);

  const [retourbonDate, setRetourbonDate] = useState("");
  const [retourbonCountedBy, setRetourbonCountedBy] = useState("");
  const [retourbonPallets, setRetourbonPallets] = useState(0);
  const [retourbonBoxes, setRetourbonBoxes] = useState(0);
  const [retourbonCupType, setRetourbonCupType] = useState("");
  const [retourbonCount, setRetourbonCount] = useState(0);

  const [wasrapportDate, setWasrapportDate] = useState("");
  const [wasrapportCountedBy, setWasrapportCountedBy] = useState("");
  const [wasrapportCupType, setWasrapportCupType] = useState("");
  const [wasrapportCupsPerBox, setWasrapportCupsPerBox] = useState(0);
  const [wasrapportFullBoxes, setWasrapportFullBoxes] = useState(0);
  const [wasrapportRemaining, setWasrapportRemaining] = useState(0);

  useEffect(() => {
    if (projectId) fetchProject();
  }, [projectId]);

  const fetchProject = async () => {
    setLoading(true);
    try {
      const data = await api.projects.get(projectId);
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

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProjectName.trim()) return;
    try {
      await api.projects.update(projectId, { name: editProjectName.trim() });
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

  const handleCompleteProject = async () => {
    setActing(true);
    try {
      await api.projects.complete(projectId);
      toast({ title: "Succes", description: "Project afgerond" });
      fetchProject();
    } catch (error) {
      toast({
        title: "Fout",
        description:
          error instanceof Error ? error.message : "Kon project niet afronden",
        variant: "destructive",
      });
    } finally {
      setActing(false);
    }
  };

  const handleReopenProject = async () => {
    setActing(true);
    try {
      await api.projects.reopen(projectId);
      toast({ title: "Succes", description: "Project heropend" });
      fetchProject();
    } catch (error) {
      toast({
        title: "Fout",
        description:
          error instanceof Error ? error.message : "Kon project niet heropenen",
        variant: "destructive",
      });
    } finally {
      setActing(false);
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

  const handleDeleteLaadbon = async (id: string) => {
    try {
      await api.loadNotes.delete(id);
      toast({ title: "Succes", description: "Laadbon verwijderd" });
      fetchProject();
    } catch (error) {
      toast({
        title: "Fout",
        description: "Kon laadbon niet verwijderen",
        variant: "destructive",
      });
    }
  };

  const handleDeleteRetourbon = async (id: string) => {
    try {
      await api.returnNotes.delete(id);
      toast({ title: "Succes", description: "Retourbon verwijderd" });
      fetchProject();
    } catch (error) {
      toast({
        title: "Fout",
        description: "Kon retourbon niet verwijderen",
        variant: "destructive",
      });
    }
  };

  const handleDeleteWasrapport = async (id: string) => {
    try {
      await api.washReports.delete(id);
      toast({ title: "Succes", description: "Wasrapport verwijderd" });
      fetchProject();
    } catch (error) {
      toast({
        title: "Fout",
        description: "Kon wasrapport niet verwijderen",
        variant: "destructive",
      });
    }
  };

  const handleCreateLaadbon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!laadbonDate.trim()) return;
    setSaving(true);
    try {
      await api.loadNotes.create(projectId, {
        date: laadbonDate.trim(),
        prepared_by: laadbonPreparedBy.trim(),
        total_pallets: laadbonPallets,
        total_boxes: laadbonBoxes,
        transport_by: laadbonTransport.trim(),
        cup_types: [{ cup_type: laadbonCupType.trim() || "Standaard", box_count: laadbonBoxes, cups_per_box: laadbonCupsPerBox || 1 }],
      });
      toast({ title: "Succes", description: "Laadbon aangemaakt" });
      setIsCreatingLaadbon(false);
      setLaadbonDate(""); setLaadbonPreparedBy(""); setLaadbonPallets(0); setLaadbonBoxes(0); setLaadbonTransport(""); setLaadbonCupType(""); setLaadbonCupsPerBox(0);
      fetchProject();
    } catch (error) {
      toast({ title: "Fout", description: error instanceof Error ? error.message : "Kon laadbon niet aanmaken", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateRetourbon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!retourbonDate.trim()) return;
    setSaving(true);
    try {
      await api.returnNotes.create(projectId, {
        date: retourbonDate.trim(),
        counted_by: retourbonCountedBy.trim(),
        total_pallets: retourbonPallets,
        total_boxes: retourbonBoxes,
        cup_types: [{ name: retourbonCupType.trim() || "Standaard", count: retourbonCount, empty_boxes: 0 }],
      });
      toast({ title: "Succes", description: "Retourbon aangemaakt" });
      setIsCreatingRetourbon(false);
      setRetourbonDate(""); setRetourbonCountedBy(""); setRetourbonPallets(0); setRetourbonBoxes(0); setRetourbonCupType(""); setRetourbonCount(0);
      fetchProject();
    } catch (error) {
      toast({ title: "Fout", description: error instanceof Error ? error.message : "Kon retourbon niet aanmaken", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateWasrapport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wasrapportDate.trim()) return;
    setSaving(true);
    try {
      await api.washReports.create(projectId, {
        date: wasrapportDate.trim(),
        counted_by: wasrapportCountedBy.trim(),
        cup_rows: [{ category: "clean", cup_type: wasrapportCupType.trim() || "Standaard", cups_per_box: wasrapportCupsPerBox || 1, full_boxes: wasrapportFullBoxes, remaining_in_last_box: wasrapportRemaining, sort_order: 0 }],
      });
      toast({ title: "Succes", description: "Wasrapport aangemaakt" });
      setIsCreatingWasrapport(false);
      setWasrapportDate(""); setWasrapportCountedBy(""); setWasrapportCupType(""); setWasrapportCupsPerBox(0); setWasrapportFullBoxes(0); setWasrapportRemaining(0);
      fetchProject();
    } catch (error) {
      toast({ title: "Fout", description: error instanceof Error ? error.message : "Kon wasrapport niet aanmaken", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (!project || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 p-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Project laden...</p>
      </div>
    );
  }

  const isActive = project.status === "active";

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar active={isActive ? "active" : "completed"} />

      <main className="mx-auto w-full max-w-7xl flex-1 p-4 pb-28 pt-4 md:pb-10 md:pt-24">
        <div className="mb-4">
          <Link
            href={isActive ? "/projects" : "/history"}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← Terug naar projecten
          </Link>
        </div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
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
              className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                isActive
                  ? "bg-primary/15 text-primary"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              {isActive ? "Actief" : "Afgerond"}
            </span>
            {isActive ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleCompleteProject}
                disabled={acting}
              >
                {acting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Archive className="mr-2 h-4 w-4" />
                )}
                Afronden
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={handleReopenProject}
                disabled={acting}
              >
                {acting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <X className="mr-2 h-4 w-4" />
                )}
                Heropenen
              </Button>
            )}
            {isActive && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditProjectName(project.name);
                  setIsEditingProject(true);
                }}
              >
                <Edit className="mr-2 h-4 w-4" /> Wijzigen
              </Button>
            )}
          </div>
        </div>

        <Dialog open={isEditingProject} onOpenChange={setIsEditingProject}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Project hernoemen</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateProject} className="grid gap-6 py-2">
              <div className="grid gap-2">
                <Label htmlFor="project-name">Projectnaam</Label>
                <Input
                  id="project-name"
                  value={editProjectName}
                  onChange={(e) => setEditProjectName(e.target.value)}
                  placeholder="Projectnaam"
                  autoFocus
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="cancel"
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

        <Dialog
          open={deletingId !== null}
          onOpenChange={(open) => {
            if (!open) setDeletingId(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Project verwijderen</DialogTitle>
            </DialogHeader>
            <DialogDescription>
              Weet je zeker dat je project &quot;{project.name}&quot; wilt
              verwijderen? Dit kan alleen als er geen componenten meer in staan.
            </DialogDescription>
            <DialogFooter>
              <Button
                type="button"
                variant="cancel"
                onClick={() => setDeletingId(null)}
              >
                Annuleren
              </Button>
              <Button variant="destructive" onClick={handleDeleteProject}>
                Verwijderen
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Tabs
          defaultValue="load-notes"
          onValueChange={(v) => setActiveTab(v as TabValue)}
        >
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
                {project.load_notes?.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <Archive className="mx-auto mb-4 h-12 w-12" />
                    <p>Er zijn nog geen laadbonnen aangemaakt.</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Datum</TableHead>
                        <TableHead>Klaargezet door</TableHead>
                        <TableHead className="hidden sm:table-cell">
                          Palletten
                        </TableHead>
                        <TableHead className="hidden sm:table-cell">
                          Boxen
                        </TableHead>
                        <TableHead className="hidden md:table-cell">
                          Transport
                        </TableHead>
                        <TableHead>Acties</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {project.load_notes?.map((laadbon: Laadbon) => (
                        <TableRow key={laadbon.id}>
                          <TableCell>
                            {format(new Date(laadbon.date), "dd-MM-yyyy", {
                              locale: nl,
                            })}
                          </TableCell>
                          <TableCell>{laadbon.prepared_by || "-"}</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            {laadbon.total_pallets}
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">
                            {laadbon.total_boxes}
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            {laadbon.transport_by || "-"}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-primary hover:bg-primary/15 hover:text-primary"
                                aria-label={`Wijzig laadbon ${laadbon.id}`}
                                onClick={() =>
                                  router.push(
                                    `/projects/${project.id}/load-notes/${laadbon.id}`,
                                  )
                                }
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive hover:bg-destructive/15 hover:text-destructive"
                                aria-label={`Verwijder laadbon`}
                                onClick={() => handleDeleteLaadbon(laadbon.id)}
                                disabled={deletingId === laadbon.id}
                              >
                                {deletingId === laadbon.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Trash2 className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}

                {isActive && (
                  <div className="p-4">
                    <Button variant="outline" className="w-full sm:w-auto" onClick={() => setIsCreatingLaadbon(true)}>
                      <Plus className="mr-2 h-4 w-4" /> Nieuwe laadbon
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="return-notes">
            <Card>
              <CardHeader>
                <CardTitle>Retourbonnen voor {project.name}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {project.return_notes?.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <Archive className="mx-auto mb-4 h-12 w-12" />
                    <p>Er zijn nog geen retourbonnen aangemaakt.</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Datum</TableHead>
                        <TableHead>Geteld door</TableHead>
                        <TableHead className="hidden sm:table-cell">
                          Palletten
                        </TableHead>
                        <TableHead className="hidden sm:table-cell">
                          Boxen
                        </TableHead>
                        <TableHead>Acties</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {project.return_notes?.map((retourbon: Retourbon) => (
                        <TableRow key={retourbon.id}>
                          <TableCell>
                            {format(new Date(retourbon.date), "dd-MM-yyyy", {
                              locale: nl,
                            })}
                          </TableCell>
                          <TableCell>{retourbon.counted_by || "-"}</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            {retourbon.total_pallets}
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">
                            {retourbon.total_boxes}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-primary hover:bg-primary/15 hover:text-primary"
                                aria-label={`Wijzig retourbon ${retourbon.id}`}
                                onClick={() =>
                                  router.push(
                                    `/projects/${project.id}/return-notes/${retourbon.id}`,
                                  )
                                }
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive hover:bg-destructive/15 hover:text-destructive"
                                aria-label={`Verwijder retourbon`}
                                onClick={() =>
                                  handleDeleteRetourbon(retourbon.id)
                                }
                                disabled={deletingId === retourbon.id}
                              >
                                {deletingId === retourbon.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Trash2 className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}

                {isActive && (
                  <div className="p-4">
                    <Button variant="outline" className="w-full sm:w-auto" onClick={() => setIsCreatingRetourbon(true)}>
                      <Plus className="mr-2 h-4 w-4" /> Nieuwe retourbon
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="wash-reports">
            <Card>
              <CardHeader>
                <CardTitle>Wasrapporten voor {project.name}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {project.wash_reports?.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <Archive className="mx-auto mb-4 h-12 w-12" />
                    <p>Er zijn nog geen wasrapporten aangemaakt.</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Datum</TableHead>
                        <TableHead>Geteld door</TableHead>
                        <TableHead className="hidden sm:table-cell">
                          Status
                        </TableHead>
                        <TableHead>Acties</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {project.wash_reports?.map((wasrapport: Wasrapport) => (
                        <TableRow key={wasrapport.id}>
                          <TableCell>
                            {format(new Date(wasrapport.date), "dd-MM-yyyy", {
                              locale: nl,
                            })}
                          </TableCell>
                          <TableCell>{wasrapport.counted_by || "-"}</TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                                wasrapport.status === "concept"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-primary/15 text-primary"
                              }`}
                            >
                              {wasrapport.status}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-primary hover:bg-primary/15 hover:text-primary"
                                aria-label={`Wijzig wasrapport ${wasrapport.id}`}
                                onClick={() =>
                                  router.push(
                                    `/projects/${project.id}/wash-reports/${wasrapport.id}`,
                                  )
                                }
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive hover:bg-destructive/15 hover:text-destructive"
                                aria-label={`Verwijder wasrapport`}
                                onClick={() =>
                                  handleDeleteWasrapport(wasrapport.id)
                                }
                                disabled={deletingId === wasrapport.id}
                              >
                                {deletingId === wasrapport.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Trash2 className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}

                {isActive && (
                  <div className="p-4">
                    <Button variant="outline" className="w-full sm:w-auto" onClick={() => setIsCreatingWasrapport(true)}>
                      <Plus className="mr-2 h-4 w-4" /> Nieuw wasrapport
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {isActive && (
          <div className="mt-6">
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive"
              onClick={() => setDeletingId(project.id)}
            >
              <Trash2 className="mr-2 h-4 w-4" /> Project verwijderen
            </Button>
          </div>
        )}
      </main>

      <Dialog open={isCreatingLaadbon} onOpenChange={setIsCreatingLaadbon}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nieuwe laadbon</DialogTitle>
            <DialogDescription>Voer de gegevens in voor de nieuwe laadbon.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateLaadbon} className="grid gap-6 py-2">
            <div className="grid gap-2">
              <Label htmlFor="lb-date">Datum</Label>
              <Input id="lb-date" type="date" value={laadbonDate} onChange={(e) => setLaadbonDate(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lb-prepared">Klaargezet door</Label>
              <Input id="lb-prepared" value={laadbonPreparedBy} onChange={(e) => setLaadbonPreparedBy(e.target.value)} placeholder="Naam" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="lb-pallets">Palletten</Label>
                <Input id="lb-pallets" type="number" min={0} value={laadbonPallets} onChange={(e) => setLaadbonPallets(Number(e.target.value))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lb-boxes">Boxen</Label>
                <Input id="lb-boxes" type="number" min={0} value={laadbonBoxes} onChange={(e) => setLaadbonBoxes(Number(e.target.value))} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lb-transport">Transport</Label>
              <Input id="lb-transport" value={laadbonTransport} onChange={(e) => setLaadbonTransport(e.target.value)} placeholder="Transportbedrijf" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="lb-cup-type">Bekertype</Label>
                <Input id="lb-cup-type" value={laadbonCupType} onChange={(e) => setLaadbonCupType(e.target.value)} placeholder="Naam" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lb-cups-per-box">Bekers per box</Label>
                <Input id="lb-cups-per-box" type="number" min={0} value={laadbonCupsPerBox} onChange={(e) => setLaadbonCupsPerBox(Number(e.target.value))} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="cancel" onClick={() => setIsCreatingLaadbon(false)}>Annuleren</Button>
              <Button type="submit" disabled={!laadbonDate.trim() || saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Aanmaken
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isCreatingRetourbon} onOpenChange={setIsCreatingRetourbon}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nieuwe retourbon</DialogTitle>
            <DialogDescription>Voer de gegevens in voor de nieuwe retourbon.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateRetourbon} className="grid gap-6 py-2">
            <div className="grid gap-2">
              <Label htmlFor="rb-date">Datum</Label>
              <Input id="rb-date" type="date" value={retourbonDate} onChange={(e) => setRetourbonDate(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="rb-counted">Geteld door</Label>
              <Input id="rb-counted" value={retourbonCountedBy} onChange={(e) => setRetourbonCountedBy(e.target.value)} placeholder="Naam" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="rb-pallets">Palletten</Label>
                <Input id="rb-pallets" type="number" min={0} value={retourbonPallets} onChange={(e) => setRetourbonPallets(Number(e.target.value))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="rb-boxes">Boxen</Label>
                <Input id="rb-boxes" type="number" min={0} value={retourbonBoxes} onChange={(e) => setRetourbonBoxes(Number(e.target.value))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="rb-cup-type">Bekertype</Label>
                <Input id="rb-cup-type" value={retourbonCupType} onChange={(e) => setRetourbonCupType(e.target.value)} placeholder="Naam" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="rb-count">Aantal</Label>
                <Input id="rb-count" type="number" min={0} value={retourbonCount} onChange={(e) => setRetourbonCount(Number(e.target.value))} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="cancel" onClick={() => setIsCreatingRetourbon(false)}>Annuleren</Button>
              <Button type="submit" disabled={!retourbonDate.trim() || saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Aanmaken
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isCreatingWasrapport} onOpenChange={setIsCreatingWasrapport}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nieuw wasrapport</DialogTitle>
            <DialogDescription>Voer de gegevens in voor het nieuwe wasrapport.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateWasrapport} className="grid gap-6 py-2">
            <div className="grid gap-2">
              <Label htmlFor="wr-date">Datum</Label>
              <Input id="wr-date" type="date" value={wasrapportDate} onChange={(e) => setWasrapportDate(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="wr-counted">Geteld door</Label>
              <Input id="wr-counted" value={wasrapportCountedBy} onChange={(e) => setWasrapportCountedBy(e.target.value)} placeholder="Naam" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="wr-cup-type">Bekertype</Label>
                <Input id="wr-cup-type" value={wasrapportCupType} onChange={(e) => setWasrapportCupType(e.target.value)} placeholder="Naam" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="wr-cups-per-box">Bekers per box</Label>
                <Input id="wr-cups-per-box" type="number" min={0} value={wasrapportCupsPerBox} onChange={(e) => setWasrapportCupsPerBox(Number(e.target.value))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="wr-full">Volle boxen</Label>
                <Input id="wr-full" type="number" min={0} value={wasrapportFullBoxes} onChange={(e) => setWasrapportFullBoxes(Number(e.target.value))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="wr-remaining">Resterend in laatste box</Label>
                <Input id="wr-remaining" type="number" min={0} value={wasrapportRemaining} onChange={(e) => setWasrapportRemaining(Number(e.target.value))} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="cancel" onClick={() => setIsCreatingWasrapport(false)}>Annuleren</Button>
              <Button type="submit" disabled={!wasrapportDate.trim() || saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Aanmaken
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
