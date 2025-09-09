"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ApiClient } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Trash2, RotateCcw, Search, AlertTriangle } from "lucide-react"
import { format } from "date-fns"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface DeletedItem {
  id: string
  collection: string
  title: string
  deletedAt: string
  deletedBy: string
  canRestore: boolean
}

export default function BinPage() {
  const [deletedItems, setDeletedItems] = useState<DeletedItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean
    action: "restore" | "permanent"
    item: DeletedItem | null
  }>({ open: false, action: "restore", item: null })

  const { toast } = useToast()
  const apiClient = ApiClient.getInstance()

  useEffect(() => {
    loadDeletedItems()
  }, [])

  const loadDeletedItems = async () => {
    try {
      setLoading(true)
      const response = await apiClient.getBinItems()
      if (response.success && response.data.items) {
        setDeletedItems(response.data.items)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load deleted items",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRestore = async (collection: string, id: string) => {
    try {
      const response = await apiClient.restoreItem(collection, id)
      if (response.success) {
        toast({
          title: "Success",
          description: "Item restored successfully",
        })
        loadDeletedItems()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to restore item",
        variant: "destructive",
      })
    }
  }

  const handlePermanentDelete = async (collection: string, id: string) => {
    try {
      const response = await apiClient.permanentDeleteItem(collection, id)
      if (response.success) {
        toast({
          title: "Success",
          description: "Item permanently deleted",
        })
        loadDeletedItems()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to permanently delete item",
        variant: "destructive",
      })
    }
  }

  const openConfirmDialog = (action: "restore" | "permanent", item: DeletedItem) => {
    setConfirmDialog({ open: true, action, item })
  }

  const handleConfirm = async () => {
    const { action, item } = confirmDialog
    if (!item) return

    if (action === "restore") {
      await handleRestore(item.collection, item.id)
    } else {
      await handlePermanentDelete(item.collection, item.id)
    }

    setConfirmDialog({ open: false, action: "restore", item: null })
  }

  const filteredItems = deletedItems.filter(
    (item) =>
      !searchTerm ||
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.collection.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getCollectionBadge = (collection: string) => {
    const colors: Record<string, string> = {
      users: "default",
      courses: "secondary",
      lessons: "outline",
      categories: "destructive",
    }
    return colors[collection] || "secondary"
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Recycle Bin</h1>
        <p className="text-muted-foreground">Manage deleted items - restore or permanently delete them</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Trash2 className="h-5 w-5" />
                Deleted Items ({filteredItems.length})
              </CardTitle>
              <CardDescription>Items that have been soft-deleted and can be restored</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search deleted items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Deleted By</TableHead>
                  <TableHead>Deleted At</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[120px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Loading deleted items...
                    </TableCell>
                  </TableRow>
                ) : filteredItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      No deleted items found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredItems.map((item) => (
                    <TableRow key={`${item.collection}-${item.id}`}>
                      <TableCell className="font-medium">{item.title}</TableCell>
                      <TableCell>
                        <Badge variant={getCollectionBadge(item.collection) as any}>{item.collection}</Badge>
                      </TableCell>
                      <TableCell>{item.deletedBy}</TableCell>
                      <TableCell>{format(new Date(item.deletedAt), "MMM dd, yyyy 'at' HH:mm")}</TableCell>
                      <TableCell>
                        {item.canRestore ? (
                          <Badge variant="secondary">Restorable</Badge>
                        ) : (
                          <Badge variant="destructive">
                            <AlertTriangle className="mr-1 h-3 w-3" />
                            Cannot Restore
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {item.canRestore && (
                            <Button variant="outline" size="sm" onClick={() => openConfirmDialog("restore", item)}>
                              <RotateCcw className="h-3 w-3" />
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openConfirmDialog("permanent", item)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={confirmDialog.open} onOpenChange={(open) => setConfirmDialog((prev) => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmDialog.action === "restore" ? "Restore Item" : "Permanently Delete Item"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDialog.action === "restore"
                ? `Are you sure you want to restore "${confirmDialog.item?.title}"? This will make it active again.`
                : `Are you sure you want to permanently delete "${confirmDialog.item?.title}"? This action cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirm}
              className={
                confirmDialog.action === "permanent"
                  ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  : ""
              }
            >
              {confirmDialog.action === "restore" ? "Restore" : "Delete Permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
