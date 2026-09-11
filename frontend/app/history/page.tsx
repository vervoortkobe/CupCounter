"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Trash2, RotateCcw, Loader2, Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { toast } from "@/lib/use-toast";
import { api } from "@/lib/api";
import type { Project } from "@/lib/types";
import { NavBar } from "@/components/ui/navbar";
import { format } from "date-fns";
import { nl } from "date-fns/locale";

export default function HistoryPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchCompletedProjects();
  }, []);

  const fetchCompletedProjects = async () => {
    setLoading(true);
    try {
      const data = await api.projects.completed();
      setProjects(data);
    } catch (error) {
      toast({
        title: "Fout",
        description: "Kon historie van projecten niet laden",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReopen = async (id: string) => {
    try {
      await api.projects.reopen(id);
      toast({ title: "Succes", description: "Project opnieuw geopend" });
      fetchCompletedProjects();
    } catch (error) {
      toast({
        title: "Fout",
        description: "Kon project niet opnieuw openen",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.projects.delete(id);
      toast({ title: "Succes", description: "Project verwijderd" });
      setDeletingId(null);
      fetchCompletedProjects();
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
      <NavBar active="completed" />
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-slate-900">
              Afgeronde projecten
            </h1>
            <p className="text-sm text-slate-500">
              Bekijk en beheer afgeronde projecten
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="h-8 w-8 animate-spin text-[#7EB346]" />
          </div>
        ) : projects.length === 0 ? (
          <Card className="border-slate-200 bg-white text-center p-8 shadow-sm">
            <CardContent className="flex flex-col items-center justify-center gap-2 pt-6">
              <Archive className="h-12 w-12 text-[#7EB346] mb-1" />
              <h3 className="text-lg font-semibold text-slate-900">
                Geen afgeronde projecten
              </h3>
              <p className="text-sm text-slate-500">
                Er zijn momenteel nog geen afgeronde projecten.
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
                        <Link
                          href={`/projects/${project.id}`}
                          className="hover:underline hover:text-[#7EB346]"
                        >
                          {project.name}
                        </Link>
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
                            onClick={() => handleReopen(project.id)}
                            className="border-slate-200 hover:bg-slate-100 text-blue-600"
                            title="Opnieuw openen"
                          >
                            <RotateCcw className="h-4 w-4 mr-1" />
                            Heropenen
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
