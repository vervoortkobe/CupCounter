"use client";

import { useState, useEffect } from "react";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "@/lib/use-toast";
import { api } from "@/lib/api";
import type { CupType } from "@/lib/types";
import { NavBar } from "@/components/ui/navbar";
import { Loader2, Plus, Trash2, Pencil, CupSoda } from "lucide-react";

export default function CupTypesPage() {
  const [cupTypes, setCupTypes] = useState<CupType[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newCupsPerBox, setNewCupsPerBox] = useState(0);
  const [newCupsPerStack, setNewCupsPerStack] = useState(0);
  const [newStacksPerBox, setNewStacksPerBox] = useState(0);
  const [editName, setEditName] = useState("");
  const [editCupsPerBox, setEditCupsPerBox] = useState(0);
  const [editCupsPerStack, setEditCupsPerStack] = useState(0);
  const [editStacksPerBox, setEditStacksPerBox] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchCupTypes();
  }, []);

  const fetchCupTypes = async () => {
    setLoading(true);
    try {
      const data = await api.cupTypes.list();
      setCupTypes(data);
    } catch (error) {
      toast({
        title: "Fout",
        description: "Bekertypes konden niet geladen worden",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSaving(true);
    try {
      await api.cupTypes.create({
        name: newName.trim(),
        cups_per_box: newCupsPerBox || 0,
        cups_per_stack: newCupsPerStack || 0,
        stacks_per_box: newStacksPerBox || 0,
      });
      toast({ title: "Succes", description: "Bekertype aangemaakt" });
      setNewName("");
      setNewCupsPerBox(0);
      setNewCupsPerStack(0);
      setNewStacksPerBox(0);
      setIsCreating(false);
      fetchCupTypes();
    } catch (error) {
      toast({
        title: "Fout",
        description:
          error instanceof Error
            ? error.message
            : "Kon bekertype niet aanmaken",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing === null) return;
    setSaving(true);
    try {
      await api.cupTypes.update(isEditing, {
        name: editName.trim() || undefined,
        cups_per_box: editCupsPerBox,
        cups_per_stack: editCupsPerStack,
        stacks_per_box: editStacksPerBox,
      });
      toast({ title: "Succes", description: "Bekertype bijgewerkt" });
      setIsEditing(null);
      fetchCupTypes();
    } catch (error) {
      toast({
        title: "Fout",
        description:
          error instanceof Error
            ? error.message
            : "Kon bekertype niet bijwerken",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await api.cupTypes.delete(id);
      toast({ title: "Succes", description: "Bekertype verwijderd" });
      fetchCupTypes();
    } catch (error) {
      toast({
        title: "Fout",
        description:
          error instanceof Error
            ? error.message
            : "Kon bekertype niet verwijderen",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 pt-4 md:pt-20 text-slate-900">
      <NavBar active="cup-types" />
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-slate-900">
              Bekertypes
            </h1>
            <p className="text-sm text-slate-500">
              Beheer bekertypes en hun verpakkingsaantallen
            </p>
          </div>
          <Button
            onClick={() => setIsCreating(true)}
            style={{ backgroundColor: "#7EB346", color: "#FFFFFF" }}
            className="hover:bg-[#6ca03b]"
          >
            <Plus className="mr-2 h-4 w-4" /> Nieuw bekertype
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : cupTypes.length === 0 ? (
          <Card className="border-slate-200 bg-white text-center p-8 shadow-sm">
            <CardContent className="flex flex-col items-center justify-center gap-2 pt-6">
              <CupSoda className="h-12 w-12 text-[#7EB346] mb-1" />
              <h3 className="text-lg font-semibold text-slate-900">
                Geen bekertypes
              </h3>
              <p className="text-sm text-slate-500">
                Maak een nieuw bekertype aan om te beginnen.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-slate-200 bg-white overflow-hidden shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Naam</TableHead>
                    <TableHead className="hidden sm:table-cell">
                      Bekers per box
                    </TableHead>
                    <TableHead className="hidden md:table-cell">
                      Bekers per stapel
                    </TableHead>
                    <TableHead className="hidden md:table-cell">
                      Stapels per box
                    </TableHead>
                    <TableHead>Acties</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cupTypes.map((cupType) => (
                    <TableRow key={cupType.id}>
                      <TableCell className="font-medium">
                        {cupType.name}
                        <span className="block text-xs font-normal text-muted-foreground sm:hidden">
                          {cupType.cups_per_box} per box
                        </span>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {cupType.cups_per_box}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {cupType.cups_per_stack}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {cupType.stacks_per_box}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-primary hover:bg-primary/15 hover:text-primary"
                            aria-label={`Bewerk ${cupType.name}`}
                            onClick={() => {
                              setIsEditing(cupType.id);
                              setEditName(cupType.name);
                              setEditCupsPerBox(cupType.cups_per_box);
                              setEditCupsPerStack(cupType.cups_per_stack);
                              setEditStacksPerBox(cupType.stacks_per_box);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:bg-destructive/15 hover:text-destructive"
                            aria-label={`Verwijder ${cupType.name}`}
                            onClick={() => handleDelete(cupType.id)}
                            disabled={deletingId === cupType.id}
                          >
                            {deletingId === cupType.id ? (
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
            </CardContent>
          </Card>
        )}

        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nieuw bekertype</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Naam</Label>
                <Input
                  id="name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Bijv. 33 cl beker"
                  autoFocus
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="cups_per_box">Bekers per box</Label>
                <Input
                  type="number"
                  id="cups_per_box"
                  value={String(newCupsPerBox)}
                  onChange={(e) =>
                    setNewCupsPerBox(parseInt(e.target.value) || 0)
                  }
                  min="0"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="cups_per_stack">Bekers per stapel</Label>
                <Input
                  type="number"
                  id="cups_per_stack"
                  value={String(newCupsPerStack)}
                  onChange={(e) =>
                    setNewCupsPerStack(parseInt(e.target.value) || 0)
                  }
                  min="0"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="stacks_per_box">Stapels per box</Label>
                <Input
                  type="number"
                  id="stacks_per_box"
                  value={String(newStacksPerBox)}
                  onChange={(e) =>
                    setNewStacksPerBox(parseInt(e.target.value) || 0)
                  }
                  min="0"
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
                <Button type="submit" disabled={!newName.trim() || saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Aanmaken
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog
          open={isEditing !== null}
          onOpenChange={(open) => {
            if (!open) setIsEditing(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Bekertype bewerken</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdate} className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Naam</Label>
                <Input
                  id="edit-name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Wijzig de naam"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-cups_per_box">Bekers per box</Label>
                <Input
                  type="number"
                  id="edit-cups_per_box"
                  value={String(editCupsPerBox)}
                  onChange={(e) =>
                    setEditCupsPerBox(parseInt(e.target.value) || 0)
                  }
                  min="0"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-cups_per_stack">Bekers per stapel</Label>
                <Input
                  type="number"
                  id="edit-cups_per_stack"
                  value={String(editCupsPerStack)}
                  onChange={(e) =>
                    setEditCupsPerStack(parseInt(e.target.value) || 0)
                  }
                  min="0"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-stacks_per_box">Stapels per box</Label>
                <Input
                  type="number"
                  id="edit-stacks_per_box"
                  value={String(editStacksPerBox)}
                  onChange={(e) =>
                    setEditStacksPerBox(parseInt(e.target.value) || 0)
                  }
                  min="0"
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="cancel"
                  onClick={() => setIsEditing(null)}
                >
                  Annuleren
                </Button>
                <Button type="submit" disabled={!editName.trim() || saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Opslaan
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
