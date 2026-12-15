"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusBadge from "../../admin/components/status-badge";

export default function ProductTable({ rows, onEdit, onDelete }) {
  return (
    <div className="rounded-xl border bg-background">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead><TableHead>Category</TableHead><TableHead>Price</TableHead><TableHead>Stock</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length ? rows.map((product) => (
            <TableRow key={product.id}>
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
            <TableRow><TableCell colSpan={6} className="py-12 text-center text-muted-foreground">No products found.</TableCell></TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
