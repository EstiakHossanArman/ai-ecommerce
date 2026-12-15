"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusBadge from "../../admin/components/status-badge";

export default function ProductTable({ rows, onEdit, onDelete, selected = [], onSelect }) {
  return (
    <div className="rounded-xl border bg-background">
      <Table>
        <TableHeader>
          <TableRow>
            {onSelect && <TableHead className="w-10"><Checkbox aria-label="Select all on this page" checked={rows.length > 0 && rows.every((p) => selected.includes(p.id))} onCheckedChange={(v) => onSelect(rows.map((p) => p.id), Boolean(v))} /></TableHead>}
            <TableHead>Product</TableHead><TableHead>Category</TableHead><TableHead>Price</TableHead><TableHead>Stock</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length ? rows.map((product) => (
            <TableRow key={product.id} data-state={selected.includes(product.id) ? "selected" : undefined}>
              {onSelect && <TableCell><Checkbox aria-label={"Select " + product.name} checked={selected.includes(product.id)} onCheckedChange={(v) => onSelect([product.id], Boolean(v))} /></TableCell>}
              <TableCell className="font-medium">{product.icon || "📦"} {product.name}</TableCell>
              <TableCell>{product.category}</TableCell>
              <TableCell>৳{Number(product.price).toLocaleString("en-BD")}</TableCell>
              <TableCell>{product.stock}</TableCell>
              <TableCell><StatusBadge value={Number(product.stock) < 5 ? "Low stock" : "Active"} /></TableCell>
              <TableCell className="text-right">
                <Button variant="outline" size="sm" onClick={() => onEdit(product)}><Pencil /> Edit</Button>{" "}
                <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => onDelete(product)}><Trash2 /> Delete</Button>
              </TableCell>
            </TableRow>
          )) : (
            <TableRow><TableCell colSpan={7} className="py-12 text-center text-muted-foreground">No products found.</TableCell></TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
