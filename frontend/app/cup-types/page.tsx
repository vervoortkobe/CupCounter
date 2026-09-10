"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectContent, SelectValue, SelectItem } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { toast } from "@/lib/use-toast"
import { api, type CupType } from "@/lib/api"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { X, Check, Loader2, Plus, Trash2, Edit, Pencil, Circle } from "lucide-react"

export default function CupTypesPage() {
  const router = useRouter()
  const [cupTypes, setCupTypes] = useState<CupType[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [isEditing, setIsEditing] = useState<number | null>(null)
  const [newName, setNewName] = useState("")
  const [editName, setEditName] = useState("")
  const [editCupsPerBox, setEditCupsPerBox] = useState(0)
  const [editCupsPerStack, setEditCupsPerStack] = useState(0)
  const [editStacksPerBox, setEditStacksPerBox] = useState(0)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  useEffect(() => {
    fetchCupTypes()
  }, [])

  const fetchCupTypes = async () => {
    setLoading(true)
    try {
      const data = await api.cupTypes.list()
      setCupTypes(data)
    } catch (error) {
      toast({ title: "Fout", description: "Bekertypes konden niet geladen worden", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!newName.trim()) return
    try {
      await api.cupTypes.create({
        name: newName.trim(),
        cups_per_box: editCupsPerBox || 0,
        cups_per_stack: editCupsPerStack || 0,
        stacks_per_box: editStacksPerBox || 0,
      })
      toast({ title: "Succes", description: "Bekertype aangemaakt" })
      setNewName("")
      setEditCupsPerBox(0)
      setEditCupsPerStack(0)
      setEditStacksPerBox(0)
      setIsCreating(false)
      fetchCupTypes()
    } catch (error) {
      toast({ title: "Fout", description: error instanceof Error ? error.message : "Kon bekertype niet aanmaken", variant: "destructive" })
    }
  }

  const handleUpdate = async (id: number) => {
    if (!editName.trim() && editCupsPerBox === 0 && editCupsPerStack === 0 && editStacksPerBox === 0) return
    try {
      await api.cupTypes.update(id, {
        name: editName.trim(),
        cups_per_box: editCupsPerBox > 0 ? editCupsPerBox : undefined,
        cups_per_stack: editCupsPerStack > 0 ? editCupsPerStack : undefined,
        stacks_per_box: editStacksPerBox > 0 ? editStacksPerBox : undefined,
      })
      toast({ title: "Succes", description: "Bekertype bijgewerkt" })
      setIsEditing(null)
      fetchCupTypes()
    } catch (error) {
      toast({ title: "Fout", description: error instanceof Error ? error.message : "Kon bekertype niet bijwerken", variant: "destructive" })
    }
  }

  const handleDelete = async (id: number) => {
    setDeletingId(id)
    try {
      await api.cupTypes.delete(id)
      toast({ title: "Succes", description: "Bekertype verwijderd" })
      fetchCupTypes()
    } catch (error) {
      toast({ title: "Fout", description: error instanceof Error ? error.message : "Kon bekertype niet verwijderen", variant: "destructive" })
    } finally {
      setDeletingId(null)
    }
  }

  const canDelete = (cupType: CupType) => {
    return !cupTypes.some(ct => ct.id !== cupType.id && ct.name === cupType.name)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card px-4 py-4 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold">Bekertypes</h1>
          <nav className="flex items-center gap-2">
            <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Projecten</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 p-4 max-w-7xl mx-auto w-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Bekertypes beheren</h2>
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4 mr-2" /> Nieuw bekertype
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Naam</TableHead>
                    <TableHead>Aantal bekers per box</TableHead>
                    <TableHead>Aantal bekers per stapel</TableHead>
                    <TableHead>Aantal stapels per box</TableHead>
                    <TableHead className="text-right">Acties</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cupTypes.map((cupType) => (
                    <TableRow key={cupType.id}>
                      <TableCell>{cupType.name}</TableCell>
                      <TableCell>{cupType.cups_per_box}</TableCell>
                      <TableCell>{cupType.cups_per_stack}</TableCell>
                      <TableCell>{cupType.stacks_per_box}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" onClick={() => {
                            setIsEditing(cupType.id)
                            setEditName(cupType.name)
                            setEditCupsPerBox(cupType.cups_per_box)
                            setEditCupsPerStack(cupType.cups_per_stack)
                            setEditStacksPerBox(cupType.stacks_per_box)
                          }}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          {canDelete(cupType) ? (
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(cupType.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          ) : (
                            <Button variant="ghost" size="icon" disabled>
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
              <DialogTitle>Nieuw bekertype</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="py-4 grid gap-4">
              <DialogContent>
                <div className="grid gap-2">
                  <div>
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
                    <div>
                      <Label htmlFor="cups_per_box">Bekers per box</Label>
                      <Input
                        type="number"
                        id="cups_per_box"
                        value={String(editCupsPerBox)}
                        onChange={(e) => setEditCupsPerBox(parseInt(e.target.value) || 0)}
                        min="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="cups_per_stack">Bekers per stapel</Label>
                      <Input
                        type="number"
                        id="cups_per_stack"
                        value={String(editCupsPerStack)}
                        onChange={(e) => setEditCupsPerStack(parseInt(e.target.value) || 0)}
                        min="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="stacks_per_box">Stapels per box</Label>
                      <Input
                        type="number"
                        id="stacks_per_box"
                        value={String(editStacksPerBox)}
                        onChange={(e) => setEditStacksPerBox(parseInt(e.target.value) || 0)}
                        min="0"
                      />
                    </div>
                  </div>
                </div>
              </DialogContent>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>Annuleren</Button>
                <Button type="submit" disabled={!newName.trim()}>
{loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : " "}{" "}
                   {isCreating ? "Aanmaken..." : "Aanmaken"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={!!isEditing} onOpenChange={setIsEditing}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Bekertype bewerken</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdate} className="py-4 grid gap-4">
              <DialogContent>
                <div className="grid gap-2">
                  <div>
                    <Label htmlFor="name">Naam</Label>
                    <Input
                      id="name"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Wijzig de naam"
                    />
                  </div>
                  <div className="grid gap-2">
                    <div>
                      <Label htmlFor="cups_per_box">Bekers per box</Label>
                      <Input
                        type="number"
                        id="cups_per_box"
                        value={String(editCupsPerBox)}
                        onChange={(e) => setEditCupsPerBox(parseInt(e.target.value) || 0)}
                        min="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="cups_per_stack">Bekers per stapel</Label>
                      <Input
                        type="number"
                        id="cups_per_stack"
                        value={String(editCupsPerStack)}
                        onChange={(e) => setEditCupsPerStack(parseInt(e.target.value) || 0)}
                        min="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="stacks_per_box">Stapels per box</Label>
                      <Input
                        type="number"
                        id="stacks_per_box"
                        value={String(editStacksPerBox)}
                        onChange={(e) => setEditStacksPerBox(parseInt(e.target.value) || 0)}
                        min="0"
                      />
                    </div>
                  </div>
                </div>
              </DialogContent>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditing(null)}>Annuleren</Button>
                <Button type="submit" disabled={!editName.trim()}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : " "}{" "}
                  {isEditing ? "Opslaan..." : "Opslaan"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}